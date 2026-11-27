import { NextRequest, NextResponse } from 'next/server';
import {
  normalizeWhatsAppDigits,
  resolveCustomerContact,
  sendBookingEmail,
  sendBookingWhatsApp,
  type BookingNotificationPayload,
  type ChannelDeliveryResult,
} from '../../../../lib/booking-notifications';
import {
  acquireNotificationLock,
  getDayBeforeDate,
  getIstDateString,
  getScheduledBookingRecord,
  releaseNotificationLock,
  saveScheduledBookingRecord,
} from '../../../../lib/booking-reminder-store';

export async function POST(request: NextRequest) {
  let lockToken = '';
  let lockedBookingId = '';

  try {
    const body = (await request.json()) as Partial<BookingNotificationPayload>;

    const customerName = String(body.customerName || '').trim();
    const bookingDate = String(body.bookingDate || '').trim();
    const astrologerName = String(body.astrologerName || 'Punyam Astrologer').trim();

    if (!customerName || !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)) {
      return NextResponse.json(
        {
          error:
            'Missing required fields. Expected customerName and bookingDate (YYYY-MM-DD).',
        },
        { status: 400 }
      );
    }

    const bookingId =
      String(body.bookingId || '').trim() || `CONSULTATION_${Date.now()}`;
    const bookingReference =
      String(body.bookingReference || '').trim() || bookingId;
    const userId =
      body.userId !== undefined && body.userId !== null && !Number.isNaN(Number(body.userId))
        ? Number(body.userId)
        : null;

    // Acquire atomic per-booking lock to prevent duplicate confirmations during concurrent calls
    const lock = await acquireNotificationLock('confirmation', bookingId, 120);
    if (!lock.acquired) {
      return NextResponse.json({
        ok: true,
        duplicate: true,
        bookingId,
        bookingReference,
        reason: 'Confirmation notification is already in progress for this booking.',
      });
    }
    lockToken = lock.token;
    lockedBookingId = bookingId;

    // Check existing record for idempotency (prevent duplicate confirmations for the same booking)
    const existing = await getScheduledBookingRecord(bookingId);
    if (existing?.confirmationSentAt) {
      return NextResponse.json({
        ok: true,
        duplicate: true,
        bookingId,
        bookingReference: existing.bookingReference,
        confirmationSentAt: existing.confirmationSentAt,
        reminder: {
          scheduled: existing.status === 'scheduled',
          reminderDate: existing.reminderDate,
        },
      });
    }

    // Resolve CustomUser.email and authoritative Booking.contact_phone (never CustomUser.phone)
    const resolvedContact = await resolveCustomerContact({
      bookingId,
      userId,
      existingEmail: body.customerEmail || existing?.customerEmail,
      existingContactPhone:
        body.contactPhone || body.customerPhone || existing?.customerPhone,
    });

    const normalizedContactPhone = normalizeWhatsAppDigits(resolvedContact.contactPhone);

    const payload: BookingNotificationPayload = {
      bookingId,
      bookingReference,
      userId,
      customerName,
      customerEmail: resolvedContact.email,
      contactPhone: normalizedContactPhone,
      customerPhone: normalizedContactPhone,
      astrologerName,
      bookingDate,
      timeSlot: String(body.timeSlot || existing?.timeSlot || '').trim(),
      durationMinutes: Number(body.durationMinutes) || existing?.durationMinutes || 30,
      amount: Number(body.amount) || existing?.amount || 500,
      language: String(body.language || existing?.language || '').trim(),
      topic: String(body.topic || existing?.topic || '').trim(),
      paymentId: String(body.paymentId || existing?.paymentId || '').trim(),
    };

    // Compute day-before reminder date strictly in Asia/Kolkata timezone
    const todayIst = getIstDateString(0);
    const shouldScheduleReminder = bookingDate > todayIst;
    const reminderDate = shouldScheduleReminder ? getDayBeforeDate(bookingDate) : null;

    // Only send channels not already delivered on an earlier partial attempt
    const emailPromise: Promise<ChannelDeliveryResult> = existing?.confirmationEmailSentAt
      ? Promise.resolve({
          status: 'skipped',
          provider: 'already-sent',
          reason: `Confirmation email already sent at ${existing.confirmationEmailSentAt}`,
        })
      : sendBookingEmail('confirmation', payload, reminderDate);

    const whatsappPromise: Promise<ChannelDeliveryResult> = existing?.confirmationWhatsAppSentAt
      ? Promise.resolve({
          status: 'skipped',
          provider: 'already-sent',
          reason: `Confirmation WhatsApp already sent at ${existing.confirmationWhatsAppSentAt}`,
        })
      : sendBookingWhatsApp('confirmation', payload, reminderDate);

    const [emailResult, whatsappResult] = await Promise.all([emailPromise, whatsappPromise]);

    const nowIso = new Date().toISOString();
    const confirmationEmailSentAt =
      existing?.confirmationEmailSentAt || (emailResult.status === 'sent' ? nowIso : null);
    const confirmationWhatsAppSentAt =
      existing?.confirmationWhatsAppSentAt || (whatsappResult.status === 'sent' ? nowIso : null);

    // Mark overall confirmation complete only when no attempted channel failed and at least one succeeded
    const anyFailed = emailResult.status === 'failed' || whatsappResult.status === 'failed';
    const anyDelivered = Boolean(confirmationEmailSentAt || confirmationWhatsAppSentAt);
    const confirmationSentAt = !anyFailed && anyDelivered ? nowIso : null;

    const recordStatus =
      existing?.status === 'sent' || existing?.status === 'cancelled'
        ? existing.status
        : shouldScheduleReminder && reminderDate
          ? 'scheduled'
          : 'not-applicable';

    const saved = await saveScheduledBookingRecord({
      bookingId: payload.bookingId,
      bookingReference: payload.bookingReference,
      userId: payload.userId,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail || '',
      customerPhone: payload.customerPhone || '',
      astrologerName: payload.astrologerName,
      bookingDate: payload.bookingDate,
      reminderDate,
      timeSlot: payload.timeSlot,
      durationMinutes: payload.durationMinutes || 30,
      amount: payload.amount || 500,
      language: payload.language || '',
      topic: payload.topic || '',
      paymentId: payload.paymentId || '',
      createdAt: existing?.createdAt || nowIso,
      confirmationSentAt,
      confirmationEmailSentAt,
      confirmationWhatsAppSentAt,
      reminderSentAt: existing?.reminderSentAt || null,
      reminderEmailSentAt: existing?.reminderEmailSentAt || null,
      reminderWhatsAppSentAt: existing?.reminderWhatsAppSentAt || null,
      status: recordStatus,
      lastError: anyFailed
        ? [emailResult.reason, whatsappResult.reason].filter(Boolean).join(' | ')
        : null,
    });

    return NextResponse.json({
      ok: true,
      duplicate: false,
      bookingId: payload.bookingId,
      bookingReference: payload.bookingReference,
      email: emailResult,
      whatsapp: whatsappResult,
      reminder: {
        scheduled: recordStatus === 'scheduled' && saved.saved,
        reminderDate,
        storage: saved.storage,
        reason:
          recordStatus !== 'scheduled'
            ? 'Booking is for today or a past date; immediate confirmation covers it.'
            : saved.error,
      },
    });
  } catch (error: unknown) {
    console.error('Booking confirmation notification error:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to process booking notifications',
      },
      { status: 500 }
    );
  } finally {
    if (lockedBookingId && lockToken) {
      await releaseNotificationLock('confirmation', lockedBookingId, lockToken);
    }
  }
}
