import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { mkdtemp, rm } from 'node:fs/promises';
import { NextRequest } from 'next/server';
import { POST as notifyPost } from '../src/app/api/bookings/notify/route';
import { GET as sendRemindersGet } from '../src/app/api/bookings/send-reminders/route';
import {
  GET as backendProxyGet,
  POST as backendProxyPost,
} from '../src/app/api/backend/[...path]/route';
import {
  getDayBeforeDate,
  getIstDateString,
  getScheduledBookingRecord,
  shiftCalendarDate,
} from '../src/lib/booking-reminder-store';
import {
  buildEmailContent,
  buildWhatsAppMessageText,
  normalizeWhatsAppDigits,
} from '../src/lib/booking-notifications';

interface MockFetchCall {
  url: string;
  method: string;
  body: string;
  headers: Record<string, string>;
}

/** Generates synthetic, non-real test identifiers and E.164 phone numbers dynamically at runtime. */
function makeDynamicFixture(countryDigits: string) {
  const suffix = crypto.randomInt(1000000, 9999999);
  const altSuffix = crypto.randomInt(1000000, 9999999);
  const bookingId = crypto.randomUUID();
  const shortCode = bookingId.slice(0, 8).toUpperCase();
  const userId = crypto.randomInt(100, 9999);
  const astrologerId = crypto.randomInt(10, 99);
  const amount = crypto.randomInt(3, 12) * 100;
  const durationMinutes = 30;
  return {
    bookingId,
    bookingReference: `TEST-${shortCode}`,
    userId,
    astrologerId,
    amount,
    durationMinutes,
    customerName: `Test Seeker ${shortCode}`,
    customerEmail: `seeker.${shortCode.toLowerCase()}@example.invalid`,
    contactPhone: `+${countryDigits}555${suffix}`,
    contactPhoneDigits: `${countryDigits}555${suffix}`,
    loginPhone: `+${countryDigits}555${altSuffix}`,
    loginPhoneDigits: `${countryDigits}555${altSuffix}`,
    astrologerName: `Test Astrologer ${astrologerId}`,
    accessToken: `tok_${crypto.randomBytes(12).toString('hex')}`,
    razorpayOrderId: `order_${crypto.randomBytes(6).toString('hex')}`,
    razorpayPaymentId: `pay_${crypto.randomBytes(6).toString('hex')}`,
    razorpaySignature: crypto.randomBytes(16).toString('hex'),
  };
}

function createTempEnv() {
  const savedEnv = { ...process.env };
  const originalFetch = globalThis.fetch;
  return {
    restore() {
      for (const key of Object.keys(process.env)) {
        if (!(key in savedEnv)) {
          delete process.env[key];
        }
      }
      Object.assign(process.env, savedEnv);
      globalThis.fetch = originalFetch;
    },
  };
}

function makeJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function createInMemoryUpstashMock() {
  const hashes = new Map<string, Map<string, string>>();
  const strings = new Map<string, { value: string; expiresAt: number }>();

  return (body: string): Response => {
    const args = JSON.parse(body) as (string | number)[];
    const cmd = String(args[0]).toUpperCase();

    if (cmd === 'HSET') {
      const key = String(args[1]);
      const field = String(args[2]);
      const val = String(args[3]);
      if (!hashes.has(key)) hashes.set(key, new Map());
      hashes.get(key)!.set(field, val);
      return makeJsonResponse({ result: 1 });
    }
    if (cmd === 'HGET') {
      const key = String(args[1]);
      const field = String(args[2]);
      return makeJsonResponse({ result: hashes.get(key)?.get(field) ?? null });
    }
    if (cmd === 'HGETALL') {
      const key = String(args[1]);
      const map = hashes.get(key);
      if (!map) return makeJsonResponse({ result: [] });
      const flat: string[] = [];
      for (const [k, v] of map.entries()) {
        flat.push(k, v);
      }
      return makeJsonResponse({ result: flat });
    }
    if (cmd === 'SET') {
      const key = String(args[1]);
      const val = String(args[2]);
      const hasNx = args.includes('NX');
      const exIndex = args.indexOf('EX');
      const ttlSec = exIndex >= 0 ? Number(args[exIndex + 1]) : 300;
      const now = Date.now();
      const existing = strings.get(key);
      if (hasNx && existing && existing.expiresAt > now) {
        return makeJsonResponse({ result: null });
      }
      strings.set(key, { value: val, expiresAt: now + ttlSec * 1000 });
      return makeJsonResponse({ result: 'OK' });
    }
    if (cmd === 'GET') {
      const key = String(args[1]);
      const existing = strings.get(key);
      if (!existing || existing.expiresAt <= Date.now()) {
        strings.delete(key);
        return makeJsonResponse({ result: null });
      }
      return makeJsonResponse({ result: existing.value });
    }
    if (cmd === 'DEL') {
      const key = String(args[1]);
      const existed = strings.delete(key) ? 1 : 0;
      return makeJsonResponse({ result: existed });
    }
    return makeJsonResponse({ error: `Unsupported mock command: ${cmd}` }, 400);
  };
}

test('1. IST timezone handling, future booking reminder date math, and dynamic international E.164 normalization', () => {
  // Exact IST boundary: 18:29:59Z is 23:59:59 IST; 18:30:00Z is next day 00:00:00 IST
  assert.equal(getIstDateString(0, new Date('2026-11-26T18:29:59.000Z')), '2026-11-26');
  assert.equal(getIstDateString(0, new Date('2026-11-26T18:30:00.000Z')), '2026-11-27');

  // Exact scenario: booked 2026-11-27 for 2026-12-04 -> reminder on 2026-12-03
  assert.equal(getDayBeforeDate('2026-12-04'), '2026-12-03');
  assert.equal(getDayBeforeDate('2026-12-01'), '2026-11-30');
  assert.equal(getDayBeforeDate('2027-01-01'), '2026-12-31');
  assert.equal(getDayBeforeDate('2028-03-01'), '2028-02-29');
  assert.equal(shiftCalendarDate('2026-11-27', 7), '2026-12-04');

  // Dynamic country calling codes preserved cleanly with zero hardcoded country code
  const uae = makeDynamicFixture('971');
  const uk = makeDynamicFixture('44');
  const inSample = makeDynamicFixture('91');
  assert.equal(normalizeWhatsAppDigits(uae.contactPhone), uae.contactPhoneDigits);
  assert.equal(normalizeWhatsAppDigits(uk.contactPhone), uk.contactPhoneDigits);
  assert.equal(normalizeWhatsAppDigits(inSample.contactPhone), inSample.contactPhoneDigits);
  assert.equal(normalizeWhatsAppDigits(''), '');
});

test('2. Message content includes all dynamic booking details for Email and WhatsApp', () => {
  const f = makeDynamicFixture('971');
  const payload = {
    bookingId: f.bookingId,
    bookingReference: f.bookingReference,
    customerName: f.customerName,
    customerEmail: f.customerEmail,
    contactPhone: f.contactPhone,
    astrologerName: f.astrologerName,
    bookingDate: '2026-12-04',
    timeSlot: '16:00',
    durationMinutes: f.durationMinutes,
    amount: f.amount,
    language: 'Malayalam',
    topic: 'Career & Business',
  };

  const confirmEmail = buildEmailContent('confirmation', payload, '2026-12-03');
  assert.ok(confirmEmail.html.includes(f.bookingReference));
  assert.ok(confirmEmail.html.includes(f.customerName));
  assert.ok(confirmEmail.html.includes(f.astrologerName));
  assert.match(confirmEmail.html, /4 December 2026/);
  assert.match(confirmEmail.html, /4:00 PM IST/);
  assert.ok(confirmEmail.html.includes(`${f.durationMinutes} mins`));
  assert.ok(confirmEmail.html.includes(`₹${f.amount}`));
  assert.ok(confirmEmail.html.includes(`/call/${f.bookingId}`));

  const reminderWa = buildWhatsAppMessageText('reminder', payload);
  assert.ok(reminderWa.includes(f.bookingReference));
  assert.ok(reminderWa.includes(f.astrologerName));
  assert.match(reminderWa, /4 December 2026/);
  assert.match(reminderWa, /4:00 PM IST/);
  assert.ok(reminderWa.includes(`₹${f.amount}`));
  assert.ok(reminderWa.includes(`/call/${f.bookingId}`));
});

test('3. End-to-end Django API integration: POST /bookings/ -> verify-payment (with Bearer token) -> GET /bookings/{id}/ -> /api/bookings/notify/ -> day-before reminder', async () => {
  const env = createTempEnv();
  const upstashMock = createInMemoryUpstashMock();
  const f = makeDynamicFixture('971');
  const calls: MockFetchCall[] = [];
  const whatsappRecipients: string[] = [];
  const emailRecipients: string[] = [];

  try {
    process.env.DJANGO_BACKEND_URL = 'https://mock-django.test';
    process.env.UPSTASH_REDIS_REST_URL = 'https://mock-upstash.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    process.env.CRON_SECRET = 'cron-e2e-secret';
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.EMAIL_FROM = 'Punyam Astrology <noreply@punyam.store>';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '999000111';
    process.env.WHATSAPP_ACCESS_TOKEN = 'wa_test_token';
    process.env.WHATSAPP_CONFIRMATION_TEMPLATE = 'punyam_booking_confirmed';
    process.env.WHATSAPP_REMINDER_TEMPLATE = 'punyam_booking_reminder';

    const futureDate = getIstDateString(7);
    const expectedReminderDate = getDayBeforeDate(futureDate);
    let backendStatus = 'pending';
    let savedContactPhone = '';
    let savedPaymentId: string | null = null;
    let verifiedAuthHeader = '';

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method || 'GET';
      const body = typeof init?.body === 'string' ? init.body : '';
      const headers = (init?.headers || {}) as Record<string, string>;
      calls.push({ url, method, body, headers });

      if (url === 'https://mock-upstash.test') {
        return upstashMock(body);
      }
      // API 1: POST /api/bookings/
      if (url === 'https://mock-django.test/api/bookings/' && method === 'POST') {
        const parsed = JSON.parse(body) as Record<string, unknown>;
        savedContactPhone = String(parsed.contact_phone || '');
        return makeJsonResponse(
          {
            id: f.bookingId,
            booking_reference: f.bookingReference,
            ...parsed,
            status: 'pending',
          },
          201
        );
      }
      // API 3: POST /api/bookings/{id}/verify-payment/
      if (
        url === `https://mock-django.test/api/bookings/${f.bookingId}/verify-payment/` &&
        method === 'POST'
      ) {
        verifiedAuthHeader = headers['Authorization'] || headers['authorization'] || '';
        const parsed = JSON.parse(body) as {
          razorpay_order_id?: string;
          razorpay_payment_id?: string;
          razorpay_signature?: string;
        };
        assert.equal(parsed.razorpay_order_id, f.razorpayOrderId);
        assert.equal(parsed.razorpay_payment_id, f.razorpayPaymentId);
        assert.equal(parsed.razorpay_signature, f.razorpaySignature);
        backendStatus = 'confirmed';
        savedPaymentId = parsed.razorpay_payment_id || null;
        return makeJsonResponse({
          id: f.bookingId,
          booking_reference: f.bookingReference,
          status: 'confirmed',
          payment_id: savedPaymentId,
          payment_completed_at: new Date().toISOString(),
          contact_phone: savedContactPhone,
        });
      }
      // API 2: GET /api/bookings/{id}/
      if (url === `https://mock-django.test/api/bookings/${f.bookingId}/` && method === 'GET') {
        return makeJsonResponse({
          id: f.bookingId,
          booking_reference: f.bookingReference,
          user: f.userId,
          user_details: {
            id: f.userId,
            email: f.customerEmail,
            first_name: f.customerName,
            last_name: '',
            phone: f.loginPhone, // Different from contact_phone — must NEVER be used for WhatsApp
          },
          astrologer: f.astrologerId,
          astrologer_details: { id: f.astrologerId, name: f.astrologerName },
          language: 1,
          language_details: { name: 'Malayalam' },
          topic: 2,
          topic_details: { name: 'Career & Business' },
          time_slot: 14,
          time_slot_details: { date: futureDate, time: '16:30:00' },
          consultation_type: 'book_call',
          duration_minutes: f.durationMinutes,
          amount: f.amount,
          status: backendStatus,
          payment_id: savedPaymentId,
          contact_phone: savedContactPhone,
          notes: 'Dynamic integration test',
        });
      }
      if (url === 'https://api.resend.com/emails') {
        const parsed = JSON.parse(body) as { to: string[] };
        emailRecipients.push(...parsed.to);
        return makeJsonResponse({ id: `email_${emailRecipients.length}` });
      }
      if (url.includes('graph.facebook.com')) {
        const parsed = JSON.parse(body) as { to: string };
        whatsappRecipients.push(parsed.to);
        return makeJsonResponse({ messages: [{ id: `wa_${whatsappRecipients.length}` }] });
      }
      return makeJsonResponse({}, 404);
    }) as typeof fetch;

    // Step 1: Create Booking through existing Next.js proxy with dynamic contact_phone
    const createRes = await backendProxyPost(
      new NextRequest('https://punyam.store/api/backend/bookings/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: f.userId,
          astrologer: f.astrologerId,
          language: 1,
          topic: 2,
          time_slot: 14,
          consultation_type: 'book_call',
          duration_minutes: f.durationMinutes,
          amount: f.amount,
          notes: 'Dynamic integration test',
          contact_phone: f.contactPhone,
        }),
      }),
      { params: Promise.resolve({ path: ['bookings'] }) }
    );
    const createdJson = (await createRes.json()) as { id: string; contact_phone: string };
    assert.equal(createRes.status, 201);
    assert.equal(createdJson.id, f.bookingId);
    assert.equal(createdJson.contact_phone, f.contactPhone);

    // Guard check: Calling /api/bookings/notify/ BEFORE payment verification must fail with 409
    const preVerifyNotify = await notifyPost(
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: f.bookingId }),
      })
    );
    assert.equal(preVerifyNotify.status, 409);
    assert.equal(whatsappRecipients.length, 0);
    assert.equal(emailRecipients.length, 0);

    // Step 2: Verify Razorpay payment via proxy (forwards Authorization Bearer header)
    const verifyRes = await backendProxyPost(
      new NextRequest(`https://punyam.store/api/backend/bookings/${f.bookingId}/verify-payment/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${f.accessToken}`,
        },
        body: JSON.stringify({
          razorpay_order_id: f.razorpayOrderId,
          razorpay_payment_id: f.razorpayPaymentId,
          razorpay_signature: f.razorpaySignature,
        }),
      }),
      { params: Promise.resolve({ path: ['bookings', f.bookingId, 'verify-payment'] }) }
    );
    const verifiedJson = (await verifyRes.json()) as { status: string; contact_phone: string };
    assert.equal(verifyRes.status, 200);
    assert.equal(verifiedJson.status, 'confirmed');
    assert.equal(verifiedJson.contact_phone, f.contactPhone);
    assert.equal(verifiedAuthHeader, `Bearer ${f.accessToken}`);

    // Step 3: GET Booking details through proxy returns same contact_phone
    const getRes = await backendProxyGet(
      new NextRequest(`https://punyam.store/api/backend/bookings/${f.bookingId}/`),
      { params: Promise.resolve({ path: ['bookings', f.bookingId] }) }
    );
    const getJson = (await getRes.json()) as { contact_phone: string };
    assert.equal(getRes.status, 200);
    assert.equal(getJson.contact_phone, f.contactPhone);

    // Step 4: Call /api/bookings/notify/ after payment verification
    const notifyRes = await notifyPost(
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: f.bookingId,
          contactPhone: f.contactPhone,
        }),
      })
    );
    const notifyJson = (await notifyRes.json()) as {
      ok: boolean;
      duplicate: boolean;
      email: { status: string };
      whatsapp: { status: string };
      reminder: { scheduled: boolean; reminderDate: string };
    };
    assert.equal(notifyRes.status, 200);
    assert.equal(notifyJson.ok, true);
    assert.equal(notifyJson.duplicate, false);
    assert.equal(notifyJson.email.status, 'sent');
    assert.equal(notifyJson.whatsapp.status, 'sent');
    assert.equal(notifyJson.reminder.scheduled, true);
    assert.equal(notifyJson.reminder.reminderDate, expectedReminderDate);

    // Duplicate confirmation call must be blocked cleanly
    const dupRes = await notifyPost(
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: f.bookingId, contactPhone: f.contactPhone }),
      })
    );
    const dupJson = (await dupRes.json()) as { duplicate: boolean };
    assert.equal(dupJson.duplicate, true);

    // Step 5: Day-before reminder runs on bookingDate - 1 day
    const cronRes = await sendRemindersGet(
      new NextRequest(`https://punyam.store/api/bookings/send-reminders/?date=${expectedReminderDate}`, {
        headers: { Authorization: 'Bearer cron-e2e-secret' },
      })
    );
    const cronJson = (await cronRes.json()) as { sent: number };
    assert.equal(cronRes.status, 200);
    assert.equal(cronJson.sent, 1);

    // Confirm WhatsApp went ONLY to Booking.contact_phone (never user_details.phone)
    assert.deepEqual(whatsappRecipients, [f.contactPhoneDigits, f.contactPhoneDigits]);
    assert.equal(whatsappRecipients.includes(f.loginPhoneDigits), false);
    assert.deepEqual(emailRecipients, [f.customerEmail, f.customerEmail]);
  } finally {
    env.restore();
  }
});

test('4. Cancelled bookings are excluded before reminder sending and CRON_SECRET is enforced', async () => {
  const env = createTempEnv();
  const upstashMock = createInMemoryUpstashMock();
  const f = makeDynamicFixture('44');
  let emailSends = 0;
  let waSends = 0;

  try {
    process.env.DJANGO_BACKEND_URL = 'https://mock-django.test';
    process.env.UPSTASH_REDIS_REST_URL = 'https://mock-upstash.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    process.env.CRON_SECRET = 'super-secret-cron';
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '123456789';
    process.env.WHATSAPP_ACCESS_TOKEN = 'wa_test_token';

    let bookingStatus = 'confirmed';
    const futureDate = getIstDateString(7);
    const reminderDate = getDayBeforeDate(futureDate);

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const body = typeof init?.body === 'string' ? init.body : '';

      if (url === 'https://mock-upstash.test') return upstashMock(body);
      if (url.includes(`/api/bookings/${f.bookingId}/`)) {
        return makeJsonResponse({
          id: f.bookingId,
          booking_reference: f.bookingReference,
          status: bookingStatus,
          contact_phone: f.contactPhone,
          user_details: { email: f.customerEmail, first_name: f.customerName, phone: f.loginPhone },
          astrologer_details: { name: f.astrologerName },
          time_slot_details: { date: futureDate, time: '11:00:00' },
          amount: f.amount,
          duration_minutes: f.durationMinutes,
        });
      }
      if (url === 'https://api.resend.com/emails') {
        emailSends++;
        return makeJsonResponse({ id: `em_${emailSends}` });
      }
      if (url.includes('graph.facebook.com')) {
        waSends++;
        return makeJsonResponse({ messages: [{ id: `wa_${waSends}` }] });
      }
      return makeJsonResponse({}, 404);
    }) as typeof fetch;

    await notifyPost(
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: f.bookingId }),
      })
    );

    const unauthRes = await sendRemindersGet(
      new NextRequest(`https://punyam.store/api/bookings/send-reminders/?date=${reminderDate}`)
    );
    assert.equal(unauthRes.status, 401);

    bookingStatus = 'cancelled';
    const beforeEmailCount = emailSends;
    const beforeWaCount = waSends;

    const cronRes = await sendRemindersGet(
      new NextRequest(`https://punyam.store/api/bookings/send-reminders/?date=${reminderDate}`, {
        headers: { Authorization: 'Bearer super-secret-cron' },
      })
    );
    const cronJson = (await cronRes.json()) as { cancelled: number; sent: number };
    assert.equal(cronRes.status, 200);
    assert.equal(cronJson.cancelled, 1);
    assert.equal(cronJson.sent, 0);
    assert.equal(emailSends, beforeEmailCount);
    assert.equal(waSends, beforeWaCount);

    const stored = await getScheduledBookingRecord(f.bookingId);
    assert.equal(stored?.status, 'cancelled');
  } finally {
    env.restore();
  }
});

test('5. Partial notification failure retries ONLY failed channel and concurrent crons never double-send', async () => {
  const env = createTempEnv();
  const upstashMock = createInMemoryUpstashMock();
  const f = makeDynamicFixture('91');
  let emailReminderCount = 0;
  let waReminderAttempts = 0;
  let waReminderSuccess = 0;
  let failWhatsAppReminder = true;

  try {
    process.env.DJANGO_BACKEND_URL = 'https://mock-django.test';
    process.env.UPSTASH_REDIS_REST_URL = 'https://mock-upstash.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    process.env.CRON_SECRET = 'cron-key-123';
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '123456789';
    process.env.WHATSAPP_ACCESS_TOKEN = 'wa_test_token';
    process.env.WHATSAPP_CONFIRMATION_TEMPLATE = 'punyam_confirm';
    process.env.WHATSAPP_REMINDER_TEMPLATE = 'punyam_remind';

    const futureDate = getIstDateString(7);
    const reminderDate = getDayBeforeDate(futureDate);

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const body = typeof init?.body === 'string' ? init.body : '';

      if (url === 'https://mock-upstash.test') return upstashMock(body);
      if (url.includes(`/api/bookings/${f.bookingId}/`)) {
        return makeJsonResponse({
          id: f.bookingId,
          booking_reference: f.bookingReference,
          status: 'confirmed',
          contact_phone: f.contactPhone,
          user_details: { email: f.customerEmail, first_name: f.customerName, phone: f.loginPhone },
          astrologer_details: { name: f.astrologerName },
          time_slot_details: { date: futureDate, time: '18:00:00' },
          amount: f.amount,
          duration_minutes: f.durationMinutes,
        });
      }
      if (url === 'https://api.resend.com/emails') {
        const parsed = JSON.parse(body) as { subject: string };
        if (parsed.subject.includes('Reminder')) {
          emailReminderCount++;
        }
        return makeJsonResponse({ id: `em_${Date.now()}` });
      }
      if (url.includes('graph.facebook.com')) {
        const parsed = JSON.parse(body) as { template?: { name?: string } };
        if (parsed.template?.name === 'punyam_remind') {
          waReminderAttempts++;
          if (failWhatsAppReminder) {
            return makeJsonResponse({ error: { message: 'Temporary Meta 500 error' } }, 500);
          }
          waReminderSuccess++;
        }
        return makeJsonResponse({ messages: [{ id: `wa_${Date.now()}` }] });
      }
      return makeJsonResponse({}, 404);
    }) as typeof fetch;

    await notifyPost(
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: f.bookingId }),
      })
    );

    const makeCronReq = () =>
      new NextRequest(`https://punyam.store/api/bookings/send-reminders/?date=${reminderDate}`, {
        headers: { Authorization: 'Bearer cron-key-123' },
      });

    // Attempt 1: Email succeeds, WhatsApp fails -> pending retry
    const run1Res = await sendRemindersGet(makeCronReq());
    const run1 = (await run1Res.json()) as { partialRetryPending: number; sent: number };
    assert.equal(run1.partialRetryPending, 1);
    assert.equal(run1.sent, 0);
    assert.equal(emailReminderCount, 1);
    assert.equal(waReminderAttempts, 1);
    assert.equal(waReminderSuccess, 0);

    // Attempt 2: WhatsApp recovers & two concurrent crons race
    failWhatsAppReminder = false;
    const [raceA, raceB] = await Promise.all([
      sendRemindersGet(makeCronReq()),
      sendRemindersGet(makeCronReq()),
    ]);
    const raceAJson = (await raceA.json()) as { sent: number; skipped: number };
    const raceBJson = (await raceB.json()) as { sent: number; skipped: number };
    assert.equal(raceAJson.sent + raceBJson.sent, 1);
    assert.equal(raceAJson.skipped + raceBJson.skipped, 1);
    assert.equal(emailReminderCount, 1);
    assert.equal(waReminderSuccess, 1);

    const finalState = await getScheduledBookingRecord(f.bookingId);
    assert.equal(finalState?.status, 'sent');
    assert.ok(finalState?.reminderSentAt);

    // Attempt 3: Nothing left to send
    const run3Res = await sendRemindersGet(makeCronReq());
    const run3 = (await run3Res.json()) as { matched: number; sent: number };
    assert.equal(run3.matched, 0);
    assert.equal(run3.sent, 0);
  } finally {
    env.restore();
  }
});

test('6. Missing contact_phone skips WhatsApp safely (never substitutes CustomUser.phone) while Email continues working', async () => {
  const env = createTempEnv();
  const upstashMock = createInMemoryUpstashMock();
  const f = makeDynamicFixture('1');
  let whatsappApiCalls = 0;
  const emailRecipients: string[] = [];

  try {
    process.env.DJANGO_BACKEND_URL = 'https://mock-django.test';
    process.env.UPSTASH_REDIS_REST_URL = 'https://mock-upstash.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    process.env.CRON_SECRET = 'cron-missing-phone';
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '123456789';
    process.env.WHATSAPP_ACCESS_TOKEN = 'wa_test_token';

    const futureDate = getIstDateString(7);
    const reminderDate = getDayBeforeDate(futureDate);

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const body = typeof init?.body === 'string' ? init.body : '';

      if (url === 'https://mock-upstash.test') return upstashMock(body);
      if (url.includes(`/api/bookings/${f.bookingId}/`)) {
        return makeJsonResponse({
          id: f.bookingId,
          booking_reference: f.bookingReference,
          status: 'confirmed',
          contact_phone: null,
          user_details: {
            email: f.customerEmail,
            first_name: f.customerName,
            phone: f.loginPhone, // Present on user account, MUST NOT be used
          },
          astrologer_details: { name: f.astrologerName },
          time_slot_details: { date: futureDate, time: '10:30:00' },
          amount: f.amount,
          duration_minutes: f.durationMinutes,
        });
      }
      if (url === 'https://api.resend.com/emails') {
        const parsed = JSON.parse(body) as { to: string[] };
        emailRecipients.push(...parsed.to);
        return makeJsonResponse({ id: `em_${emailRecipients.length}` });
      }
      if (url.includes('graph.facebook.com')) {
        whatsappApiCalls++;
        return makeJsonResponse({ messages: [{ id: 'should_never_happen' }] });
      }
      return makeJsonResponse({}, 404);
    }) as typeof fetch;

    const confirmRes = await notifyPost(
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: f.bookingId }),
      })
    );
    const confirmJson = (await confirmRes.json()) as {
      ok: boolean;
      email: { status: string };
      whatsapp: { status: string; reason?: string };
    };
    assert.equal(confirmRes.status, 200);
    assert.equal(confirmJson.ok, true);
    assert.equal(confirmJson.email.status, 'sent');
    assert.equal(confirmJson.whatsapp.status, 'skipped');
    assert.match(confirmJson.whatsapp.reason || '', /contact_phone/i);

    const reminderRes = await sendRemindersGet(
      new NextRequest(`https://punyam.store/api/bookings/send-reminders/?date=${reminderDate}`, {
        headers: { Authorization: 'Bearer cron-missing-phone' },
      })
    );
    const reminderJson = (await reminderRes.json()) as {
      sent: number;
      results: { email?: { status: string }; whatsapp?: { status: string; reason?: string } }[];
    };
    assert.equal(reminderRes.status, 200);
    assert.equal(reminderJson.sent, 1);
    assert.equal(reminderJson.results[0].email?.status, 'sent');
    assert.equal(reminderJson.results[0].whatsapp?.status, 'skipped');
    assert.match(reminderJson.results[0].whatsapp?.reason || '', /contact_phone/i);

    assert.equal(whatsappApiCalls, 0);
    assert.deepEqual(emailRecipients, [f.customerEmail, f.customerEmail]);
  } finally {
    env.restore();
  }
});

test('7. Local file fallback works cleanly when Redis is unset and today bookings skip past reminder', async () => {
  const env = createTempEnv();
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'punyam-reminders-'));
  const f = makeDynamicFixture('65');
  try {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    process.env.DJANGO_BACKEND_URL = 'https://mock-django.test';
    process.env.BOOKING_REMINDERS_FILE = path.join(tempDir, 'reminders.json');
    process.env.RESEND_API_KEY = 're_local_test';

    const todayIst = getIstDateString(0);

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes(`/api/bookings/${f.bookingId}/`)) {
        return makeJsonResponse({
          id: f.bookingId,
          booking_reference: f.bookingReference,
          status: 'confirmed',
          contact_phone: f.contactPhone,
          user_details: { email: f.customerEmail, first_name: f.customerName },
          astrologer_details: { name: f.astrologerName },
          time_slot_details: { date: todayIst, time: '19:00:00' },
          amount: f.amount,
          duration_minutes: f.durationMinutes,
        });
      }
      if (url === 'https://api.resend.com/emails') {
        return makeJsonResponse({ id: 'local_em_1' });
      }
      return makeJsonResponse({}, 404);
    }) as typeof fetch;

    const res = await notifyPost(
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: f.bookingId }),
      })
    );

    const json = (await res.json()) as {
      ok: boolean;
      email: { status: string };
      reminder: { scheduled: boolean; reminderDate: string | null };
    };
    assert.equal(res.status, 200);
    assert.equal(json.ok, true);
    assert.equal(json.email.status, 'sent');
    assert.equal(json.reminder.scheduled, false);
    assert.equal(json.reminder.reminderDate, null);

    const stored = await getScheduledBookingRecord(f.bookingId);
    assert.equal(stored?.status, 'not-applicable');
    assert.ok(stored?.confirmationSentAt);
  } finally {
    env.restore();
    await rm(tempDir, { recursive: true, force: true });
  }
});
