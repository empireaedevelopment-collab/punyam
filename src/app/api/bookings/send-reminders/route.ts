import { NextRequest, NextResponse } from 'next/server';
import {
  normalizeWhatsAppDigits,
  sendBookingEmail,
  sendBookingWhatsApp,
  type ChannelDeliveryResult,
} from '../../../../lib/booking-notifications';
import {
  acquireNotificationLock,
  getIstDateString,
  getReminderStorageMode,
  getScheduledBookingRecord,
  listScheduledBookingRecords,
  releaseNotificationLock,
  saveScheduledBookingRecord,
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

function isAuthorized(request: NextRequest): boolean {
  const cronSecret = (process.env.CRON_SECRET || '').trim();
  if (!cronSecret) {
    // Allow local dev testing; require CRON_SECRET in production
    return process.env.NODE_ENV !== 'production';
  }
  const authHeader = request.headers.get('authorization') || '';
  if (authHeader === `Bearer ${cronSecret}`) return true;

  const querySecret = request.nextUrl.searchParams.get('secret') || '';
  return querySecret === cronSecret;
}

async function fetchBookingBackendState(bookingId: string): Promise<{
  closed: boolean;
  hasContactPhoneField: boolean;
  contactPhone: string | null;
}> {
  if (!bookingId || bookingId.startsWith('CONSULTATION_')) {
    return { closed: false, hasContactPhoneField: false, contactPhone: null };
  }
  try {
    const res = await fetch(
      `${BACKEND_BASE_URL}/api/bookings/${encodeURIComponent(bookingId)}/`,
      {
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }
    );
    if (res.status === 404) {
      return { closed: true, hasContactPhoneField: false, contactPhone: null };
    }
    if (!res.ok) {
      return { closed: false, hasContactPhoneField: false, contactPhone: null };
    }
    const data = (await res.json()) as Record<string, unknown>;
    const closed = CLOSED_STATUSES.has(String(data?.status || '').toLowerCase());
    // Read ONLY Booking.contact_phone (never user_details.phone / CustomUser.phone)
    const hasContactPhoneField = 'contact_phone' in data;
    const contactPhone =
      typeof data?.contact_phone === 'string' && data.contact_phone.trim()
        ? data.contact_phone.trim()
        : null;
    return { closed, hasContactPhoneField, contactPhone };
  } catch {
    // Do not falsely cancel a valid booking if the Django server has a transient network hiccup
    return { closed: false, hasContactPhoneField: false, contactPhone: null };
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

  const allRecords = await listScheduledBookingRecords();
  const candidates = allRecords.filter(
    (item) =>
      item.status === 'scheduled' &&
      !item.reminderSentAt &&
      (item.reminderDate === runDateIst || item.bookingDate === targetBookingDateIst)
  );

  const results: Array<{
    bookingId: string;
    bookingReference: string;
    bookingDate: string;
    reminderDate: string | null;
    action: 'sent' | 'partial-retry-pending' | 'cancelled' | 'skipped-locked' | 'skipped-duplicate' | 'failed' | 'dry-run';
    email?: ChannelDeliveryResult;
    whatsapp?: ChannelDeliveryResult;
  }> = [];

  for (const candidate of candidates) {
    if (dryRun) {
      const { closed } = await fetchBookingBackendState(candidate.bookingId);
      results.push({
        bookingId: candidate.bookingId,
        bookingReference: candidate.bookingReference,
        bookingDate: candidate.bookingDate,
        reminderDate: candidate.reminderDate,
        action: closed ? 'cancelled' : 'dry-run',
      });
      continue;
    }

    // Acquire atomic lock per booking so concurrent cron executions or retries never double-send
    const lock = await acquireNotificationLock('reminder', candidate.bookingId, 300);
    if (!lock.acquired) {
      results.push({
        bookingId: candidate.bookingId,
        bookingReference: candidate.bookingReference,
        bookingDate: candidate.bookingDate,
        reminderDate: candidate.reminderDate,
        action: 'skipped-locked',
      });
      continue;
    }

    try {
      // Re-read fresh state under the lock to guard against race conditions
      const item = (await getScheduledBookingRecord(candidate.bookingId)) || candidate;
      if (item.status !== 'scheduled' || item.reminderSentAt) {
        results.push({
          bookingId: item.bookingId,
          bookingReference: item.bookingReference,
          bookingDate: item.bookingDate,
          reminderDate: item.reminderDate,
          action: 'skipped-duplicate',
        });
        continue;
      }

      // Verify live booking status and authoritative Booking.contact_phone from Django backend
      const backendState = await fetchBookingBackendState(item.bookingId);
      if (backendState.closed) {
        await saveScheduledBookingRecord({
          ...item,
          status: 'cancelled',
          lastError: 'Booking cancelled or closed in backend before reminder date',
        });
        results.push({
          bookingId: item.bookingId,
          bookingReference: item.bookingReference,
          bookingDate: item.bookingDate,
          reminderDate: item.reminderDate,
          action: 'cancelled',
        });
        continue;
      }

      const effectiveContactPhone = normalizeWhatsAppDigits(
        backendState.hasContactPhoneField
          ? backendState.contactPhone
          : item.customerPhone
      );
      const reminderPayload = {
        ...item,
        contactPhone: effectiveContactPhone,
        customerPhone: effectiveContactPhone,
      };

      // Send only channels not already delivered on an earlier partial attempt (prevents duplicate sends on retry)
      const emailPromise: Promise<ChannelDeliveryResult> = item.reminderEmailSentAt
        ? Promise.resolve({
            status: 'skipped',
            provider: 'already-sent',
            reason: `Reminder email already sent at ${item.reminderEmailSentAt}`,
          })
        : sendBookingEmail('reminder', reminderPayload);

      const whatsappPromise: Promise<ChannelDeliveryResult> = item.reminderWhatsAppSentAt
        ? Promise.resolve({
            status: 'skipped',
            provider: 'already-sent',
            reason: `Reminder WhatsApp already sent at ${item.reminderWhatsAppSentAt}`,
          })
        : sendBookingWhatsApp('reminder', reminderPayload);

      const [emailResult, whatsappResult] = await Promise.all([emailPromise, whatsappPromise]);

      const nowIso = new Date().toISOString();
      const reminderEmailSentAt =
        item.reminderEmailSentAt || (emailResult.status === 'sent' ? nowIso : null);
      const reminderWhatsAppSentAt =
        item.reminderWhatsAppSentAt || (whatsappResult.status === 'sent' ? nowIso : null);

      const anyFailed = emailResult.status === 'failed' || whatsappResult.status === 'failed';
      const anyDelivered = Boolean(reminderEmailSentAt || reminderWhatsAppSentAt);
      const errorSummary = [emailResult.reason, whatsappResult.reason].filter(Boolean).join(' | ');

      if (!anyFailed && anyDelivered) {
        // Both attempted channels succeeded (or unconfigured channel skipped cleanly)
        await saveScheduledBookingRecord({
          ...item,
          status: 'sent',
          reminderSentAt: nowIso,
          reminderEmailSentAt,
          reminderWhatsAppSentAt,
          lastError: null,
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
      } else if (anyFailed && anyDelivered) {
        // One channel delivered, the other failed transiently: keep status='scheduled' with delivered timestamp
        // saved so the next cron retry sends ONLY the failed channel without duplicating the delivered channel.
        await saveScheduledBookingRecord({
          ...item,
          status: 'scheduled',
          reminderSentAt: null,
          reminderEmailSentAt,
          reminderWhatsAppSentAt,
          lastError: errorSummary || 'Partial channel failure; pending retry',
        });
        results.push({
          bookingId: item.bookingId,
          bookingReference: item.bookingReference,
          bookingDate: item.bookingDate,
          reminderDate: item.reminderDate,
          action: 'partial-retry-pending',
          email: emailResult,
          whatsapp: whatsappResult,
        });
      } else {
        // Neither channel delivered — leave status='scheduled' so cron retry can re-attempt
        await saveScheduledBookingRecord({
          ...item,
          status: 'scheduled',
          reminderSentAt: null,
          reminderEmailSentAt,
          reminderWhatsAppSentAt,
          lastError: errorSummary || 'No messaging channel delivered',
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
    } finally {
      await releaseNotificationLock('reminder', candidate.bookingId, lock.token);
    }
  }

  return NextResponse.json({
    ok: true,
    runDateIst,
    targetBookingDateIst,
    dryRun,
    storage: getReminderStorageMode(),
    matched: candidates.length,
    sent: results.filter((r) => r.action === 'sent').length,
    partialRetryPending: results.filter((r) => r.action === 'partial-retry-pending').length,
    cancelled: results.filter((r) => r.action === 'cancelled').length,
    skipped: results.filter(
      (r) => r.action === 'skipped-locked' || r.action === 'skipped-duplicate'
    ).length,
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
