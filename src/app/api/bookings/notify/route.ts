import { NextRequest, NextResponse } from 'next/server';
import {
  fetchDjangoBookingDetails,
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

const BLOCKED_CONFIRMATION_STATUSES = new Set([
  'pending',
  'failed',
  'cancelled',
  'canceled',
  'refunded',
  'expired',
]);

function isBookingWithoutPaymentEnabled(): boolean {
  return (
    (process.env.BOOKING_WITHOUT_PAYMENT || '').trim().toLowerCase() === 'true' ||
    (process.env.NEXT_PUBLIC_BOOKING_WITHOUT_PAYMENT || '').trim().toLowerCase() === 'true'
  );
}

export async function POST(request: NextRequest) {
  let lockToken = '';
  let lockedBookingId = '';

  try {
    const authHeader = (request.headers.get('authorization') || '').trim() || null;
    const body = (await request.json()) as Partial<BookingNotificationPayload>;

    const bookingId = String(body.bookingId || '').trim();
    if (!bookingId) {
      return NextResponse.json(
        { error: 'Missing required field: bookingId (must be the actual Django booking ID).' },
        { status: 400 }
      );
    }

    // Fetch authoritative booking record from Django `GET /api/bookings/{bookingId}/`
    const bookingLookup = await fetchDjangoBookingDetails(bookingId, authHeader);
    if (bookingLookup.notFound) {
      return NextResponse.json(
        { error: 'Booking not found in backend.' },
        { status: 404 }
      );
    }

    const djangoBooking = bookingLookup.booking;
    const backendStatus = String(djangoBooking?.status || '').toLowerCase();
    const isUnpaidTestBooking =
      isBookingWithoutPaymentEnabled() && backendStatus === 'pending';
    if (
      backendStatus &&
      BLOCKED_CONFIRMATION_STATUSES.has(backendStatus) &&
      !isUnpaidTestBooking
    ) {
      return NextResponse.json(
        {
          error: `Booking status is "${djangoBooking?.status}". Notifications are sent only after payment verification confirms the booking.`,
        },
        { status: 409 }
      );
    }

    const backendFullName = [
      djangoBooking?.user_details?.first_name || '',
      djangoBooking?.user_details?.last_name || '',
    ]
      .join(' ')
      .trim();

    const customerName = String(body.customerName || backendFullName || '').trim();
    const bookingDate = String(
      djangoBooking?.time_slot_details?.date || body.bookingDate || ''
    ).trim();
    const astrologerName = String(
      djangoBooking?.astrologer_details?.name || body.astrologerName || ''
    ).trim();

    if (!customerName || !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)) {
      return NextResponse.json(
        {
          error:
            'Missing required fields. Expected customerName and bookingDate (YYYY-MM-DD).',
        },
        { status: 400 }
      );
    }

    const bookingReference = String(
      djangoBooking?.booking_reference || body.bookingReference || bookingId
    ).trim();
    const rawUserId = djangoBooking?.user ?? body.userId;
    const userId =
      rawUserId !== undefined && rawUserId !== null && !Number.isNaN(Number(rawUserId))
        ? Number(rawUserId)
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
      authHeader,
      prefetchedBooking: bookingLookup,
    });

    const normalizedContactPhone = normalizeWhatsAppDigits(resolvedContact.contactPhone);
    const resolvedDuration = Number(
      djangoBooking?.duration_minutes ?? body.durationMinutes ?? existing?.durationMinutes ?? 0
    );
    // When BOOKING_WITHOUT_PAYMENT=true for an unpaid "pending" test booking,
    // pass amount=0 and paymentId="" so existing templates omit "Amount Paid"
    // and never falsely claim payment succeeded.
    const resolvedAmount = isUnpaidTestBooking
      ? 0
      : Number(djangoBooking?.amount ?? body.amount ?? existing?.amount ?? 0);

    const payload: BookingNotificationPayload = {
      bookingId,
      bookingReference,
      userId,
      customerName,
      customerEmail: resolvedContact.email,
      contactPhone: normalizedContactPhone,
      customerPhone: normalizedContactPhone,
      astrologerName: astrologerName || 'Astrologer',
      bookingDate,
      timeSlot: String(
        djangoBooking?.time_slot_details?.time ||
          djangoBooking?.time_slot_details?.start_time ||
          body.timeSlot ||
          existing?.timeSlot ||
          ''
      ).trim(),
      durationMinutes: resolvedDuration,
      amount: resolvedAmount,
      language: String(
        djangoBooking?.language_details?.name || body.language || existing?.language || ''
      ).trim(),
      topic: String(
        djangoBooking?.topic_details?.name || body.topic || existing?.topic || ''
      ).trim(),
      paymentId: isUnpaidTestBooking
        ? ''
        : String(djangoBooking?.payment_id || body.paymentId || existing?.paymentId || '').trim(),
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
      durationMinutes: payload.durationMinutes || 0,
      amount: payload.amount || 0,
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
