import { NextRequest, NextResponse } from 'next/server';
import {
  sendBookingEmail,
  sendBookingWhatsApp,
  type ChannelDeliveryResult,
} from '../../../../lib/booking-notifications';
import {
  getIstDateString,
  getReminderStorageMode,
  listScheduledReminders,
  saveScheduledReminder,
  shiftCalendarDate,
} from '../../../../lib/booking-reminder-store';

const BACKEND_BASE_URL = 'https://punyam.pythonanywhere.com';
const CLOSED_STATUSES = new Set([
  'completed',
  'ended',
  'cancelled',
  'canceled',
  'missed',
  'expired',
  'refunded',
]);
const RECENT_BOOKING_COOLDOWN_MS = 3 * 60 * 60 * 1000; // Avoid double-pinging bookings created <3h ago

function isAuthorized(request: NextRequest): boolean {
  const cronSecret = (process.env.CRON_SECRET || '').trim();
  if (!cronSecret) {
    // Allow unauthenticated local testing in dev; require CRON_SECRET in production
    return process.env.NODE_ENV !== 'production';
  }
  const authHeader = request.headers.get('authorization') || '';
  if (authHeader === `Bearer ${cronSecret}`) return true;

  const querySecret = request.nextUrl.searchParams.get('secret') || '';
  return querySecret === cronSecret;
}

async function isBookingClosedInBackend(bookingId: string): Promise<boolean> {
  if (!bookingId || bookingId.startsWith('CONSULTATION_')) return false;
  try {
    const res = await fetch(
      `${BACKEND_BASE_URL}/api/bookings/${encodeURIComponent(bookingId)}/`,
      {
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }
    );
    if (res.status === 404) return true;
    if (!res.ok) return false;
    const data = (await res.json()) as { status?: string };
    return CLOSED_STATUSES.has(String(data?.status || '').toLowerCase());
  } catch {
    // If backend lookup temporarily fails, do not falsely cancel the reminder
    return false;
  }
}

async function runReminderJob(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const dateParam = (request.nextUrl.searchParams.get('date') || '').trim();
  const runDateIst = /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
    ? dateParam
    : getIstDateString(0);
  const targetBookingDateIst = shiftCalendarDate(runDateIst, 1);
  const dryRun = request.nextUrl.searchParams.get('dryRun') === 'true';
  const force = request.nextUrl.searchParams.get('force') === 'true';

  const allReminders = await listScheduledReminders();
  const dueReminders = allReminders.filter(
    (item) =>
      item.status === 'scheduled' &&
      !item.reminderSentAt &&
      (item.reminderDate === runDateIst || item.bookingDate === targetBookingDateIst)
  );

  const nowMs = Date.now();
  const results: Array<{
    bookingId: string;
    bookingReference: string;
    bookingDate: string;
    reminderDate: string;
    action: 'sent' | 'cancelled' | 'skipped-recent' | 'failed' | 'dry-run';
    email?: ChannelDeliveryResult;
    whatsapp?: ChannelDeliveryResult;
  }> = [];

  for (const item of dueReminders) {
    // Skip if customer literally just received booking confirmation within the last 3 hours
    const createdMs = Date.parse(item.createdAt);
    if (!force && !Number.isNaN(createdMs) && nowMs - createdMs < RECENT_BOOKING_COOLDOWN_MS) {
      results.push({
        bookingId: item.bookingId,
        bookingReference: item.bookingReference,
        bookingDate: item.bookingDate,
        reminderDate: item.reminderDate,
        action: 'skipped-recent',
      });
      continue;
    }

    const closed = await isBookingClosedInBackend(item.bookingId);
    if (closed) {
      if (!dryRun) {
        await saveScheduledReminder({
          ...item,
          status: 'cancelled',
          lastError: 'Booking cancelled or closed before reminder date',
        });
      }
      results.push({
        bookingId: item.bookingId,
        bookingReference: item.bookingReference,
        bookingDate: item.bookingDate,
        reminderDate: item.reminderDate,
        action: 'cancelled',
      });
      continue;
    }

    if (dryRun) {
      results.push({
        bookingId: item.bookingId,
        bookingReference: item.bookingReference,
        bookingDate: item.bookingDate,
        reminderDate: item.reminderDate,
        action: 'dry-run',
      });
      continue;
    }

    const [emailResult, whatsappResult] = await Promise.all([
      sendBookingEmail('reminder', item),
      sendBookingWhatsApp('reminder', item),
    ]);

    const anySent = emailResult.status === 'sent' || whatsappResult.status === 'sent';
    const anyFailed = emailResult.status === 'failed' || whatsappResult.status === 'failed';

    if (anySent) {
      await saveScheduledReminder({
        ...item,
        status: 'sent',
        reminderSentAt: new Date().toISOString(),
        lastError: anyFailed
          ? [emailResult.reason, whatsappResult.reason].filter(Boolean).join(' | ')
          : null,
      });
      results.push({
        bookingId: item.bookingId,
        bookingReference: item.bookingReference,
        bookingDate: item.bookingDate,
        reminderDate: item.reminderDate,
        action: 'sent',
        email: emailResult,
        whatsapp: whatsappResult,
      });
    } else {
      await saveScheduledReminder({
        ...item,
        lastError:
          [emailResult.reason, whatsappResult.reason].filter(Boolean).join(' | ') ||
          'No messaging channel delivered',
      });
      results.push({
        bookingId: item.bookingId,
        bookingReference: item.bookingReference,
        bookingDate: item.bookingDate,
        reminderDate: item.reminderDate,
        action: 'failed',
        email: emailResult,
        whatsapp: whatsappResult,
      });
    }
  }

  return NextResponse.json({
    ok: true,
    runDateIst,
    targetBookingDateIst,
    dryRun,
    storage: getReminderStorageMode(),
    matched: dueReminders.length,
    sent: results.filter((r) => r.action === 'sent').length,
    cancelled: results.filter((r) => r.action === 'cancelled').length,
    skipped: results.filter((r) => r.action === 'skipped-recent').length,
    failed: results.filter((r) => r.action === 'failed').length,
    results,
  });
}

export async function GET(request: NextRequest) {
  return runReminderJob(request);
}

export async function POST(request: NextRequest) {
  return runReminderJob(request);
}

