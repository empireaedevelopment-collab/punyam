import { NextRequest, NextResponse } from 'next/server';
import {
  normalizeWhatsAppDigits,
  resolveCustomerContact,
  sendBookingEmail,
  sendBookingWhatsApp,
  type BookingNotificationPayload,
} from '../../../../lib/booking-notifications';
import {
  getDayBeforeDate,
  getIstDateString,
  saveScheduledReminder,
} from '../../../../lib/booking-reminder-store';

export async function POST(request: NextRequest) {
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

    // Resolve customer email & fallback phone from Django user profile if not sent in request
    const resolvedContact = await resolveCustomerContact(
      userId,
      body.customerEmail,
      body.customerPhone
    );

    const payload: BookingNotificationPayload = {
      bookingId,
      bookingReference,
      userId,
      customerName,
      customerEmail: resolvedContact.email,
      customerPhone: normalizeWhatsAppDigits(resolvedContact.phone),
      astrologerName,
      bookingDate,
      timeSlot: String(body.timeSlot || '').trim(),
      durationMinutes: Number(body.durationMinutes) || 30,
      amount: Number(body.amount) || 500,
      language: String(body.language || '').trim(),
      topic: String(body.topic || '').trim(),
      paymentId: String(body.paymentId || '').trim(),
    };

    // Determine whether a day-before ("yesterday of booking date") reminder should be scheduled
    const todayIst = getIstDateString(0);
    const shouldScheduleReminder = bookingDate > todayIst;
    const reminderDate = shouldScheduleReminder ? getDayBeforeDate(bookingDate) : null;

    // 1. Send immediate booking confirmation to Email & WhatsApp in parallel
    const [emailResult, whatsappResult] = await Promise.all([
      sendBookingEmail('confirmation', payload, reminderDate),
      sendBookingWhatsApp('confirmation', payload, reminderDate),
    ]);

    // 2. Schedule the day-before reminder (e.g., booked today for next week -> reminder runs 1 day before bookingDate)
    let reminderStatus: {
      scheduled: boolean;
      reminderDate: string | null;
      storage?: string;
      reason?: string;
    };

    if (shouldScheduleReminder && reminderDate) {
      const saved = await saveScheduledReminder({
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
        createdAt: new Date().toISOString(),
        reminderSentAt: null,
        status: 'scheduled',
        lastError: null,
      });

      reminderStatus = {
        scheduled: saved.saved,
        reminderDate,
        storage: saved.storage,
        reason: saved.error,
      };
    } else {
      reminderStatus = {
        scheduled: false,
        reminderDate: null,
        reason: 'Booking is for today or a past date; immediate confirmation already sent.',
      };
    }

    return NextResponse.json({
      ok: true,
      bookingId: payload.bookingId,
      bookingReference: payload.bookingReference,
      email: emailResult,
      whatsapp: whatsappResult,
      reminder: reminderStatus,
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
  }
}

