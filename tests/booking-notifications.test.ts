import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { mkdtemp, rm } from 'node:fs/promises';
import { NextRequest } from 'next/server';
import { POST as notifyPost } from '../src/app/api/bookings/notify/route';
import { GET as sendRemindersGet } from '../src/app/api/bookings/send-reminders/route';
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

test('1. IST timezone handling and future booking reminder date calculation', () => {
  // Exact boundary: 2026-11-26 18:29:59 UTC is 2026-11-26 23:59:59 IST
  assert.equal(getIstDateString(0, new Date('2026-11-26T18:29:59.000Z')), '2026-11-26');
  // 1 second later: 2026-11-26 18:30:00 UTC is 2026-11-27 00:00:00 IST
  assert.equal(getIstDateString(0, new Date('2026-11-26T18:30:00.000Z')), '2026-11-27');

  // Exact scenario: booked 2026-11-27 for 2026-12-04 -> reminder on 2026-12-03
  assert.equal(getDayBeforeDate('2026-12-04'), '2026-12-03');
  // Month boundary, year boundary, leap year boundary
  assert.equal(getDayBeforeDate('2026-12-01'), '2026-11-30');
  assert.equal(getDayBeforeDate('2027-01-01'), '2026-12-31');
  assert.equal(getDayBeforeDate('2028-03-01'), '2028-02-29');
  assert.equal(shiftCalendarDate('2026-11-27', 7), '2026-12-04');

  // Phone normalization for Indian & international numbers
  assert.equal(normalizeWhatsAppDigits('9876543210'), '919876543210');
  assert.equal(normalizeWhatsAppDigits('+91 98765-43210'), '919876543210');
  assert.equal(normalizeWhatsAppDigits('09876543210'), '919876543210');
});

test('2. Message content includes all required booking details for Email and WhatsApp', () => {
  const payload = {
    bookingId: 'bk-101',
    bookingReference: 'PUN-2026-101',
    customerName: 'Arjun Nair',
    customerEmail: 'arjun@example.com',
    customerPhone: '9876543210',
    astrologerName: 'Pandit Krishnan',
    bookingDate: '2026-12-04',
    timeSlot: '16:00',
    durationMinutes: 30,
    amount: 500,
    language: 'Malayalam',
    topic: 'Career & Business',
  };

  const confirmEmail = buildEmailContent('confirmation', payload, '2026-12-03');
  assert.match(confirmEmail.html, /PUN-2026-101/);
  assert.match(confirmEmail.html, /Arjun Nair/);
  assert.match(confirmEmail.html, /Pandit Krishnan/);
  assert.match(confirmEmail.html, /4 December 2026/);
  assert.match(confirmEmail.html, /4:00 PM IST/);
  assert.match(confirmEmail.html, /30 mins/);
  assert.match(confirmEmail.html, /Malayalam/);
  assert.match(confirmEmail.html, /Career &amp; Business/);
  assert.match(confirmEmail.html, /₹500/);
  assert.match(confirmEmail.html, /\/dashboard/);
  assert.match(confirmEmail.html, /\/call\/bk-101/);

  const reminderWa = buildWhatsAppMessageText('reminder', payload);
  assert.match(reminderWa, /PUN-2026-101/);
  assert.match(reminderWa, /Pandit Krishnan/);
  assert.match(reminderWa, /4 December 2026/);
  assert.match(reminderWa, /4:00 PM IST/);
  assert.match(reminderWa, /Malayalam/);
  assert.match(reminderWa, /Career & Business/);
  assert.match(reminderWa, /₹500/);
  assert.match(reminderWa, /\/call\/bk-101/);
});

test('3. Immediate WhatsApp + Email confirmation, Django email lookup, and duplicate prevention', async () => {
  const env = createTempEnv();
  const upstashMock = createInMemoryUpstashMock();
  const calls: MockFetchCall[] = [];

  try {
    process.env.UPSTASH_REDIS_REST_URL = 'https://mock-upstash.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.EMAIL_FROM = 'Punyam Astrology <noreply@punyam.store>';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '123456789';
    process.env.WHATSAPP_ACCESS_TOKEN = 'wa_test_token';
    process.env.WHATSAPP_CONFIRMATION_TEMPLATE = 'punyam_booking_confirmed';
    process.env.WHATSAPP_REMINDER_TEMPLATE = 'punyam_booking_reminder';

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method || 'GET';
      const body = typeof init?.body === 'string' ? init.body : '';
      const headers = (init?.headers || {}) as Record<string, string>;
      calls.push({ url, method, body, headers });

      if (url === 'https://mock-upstash.test') {
        return upstashMock(body);
      }
      if (url.includes('/api/bookings/bk-201/')) {
        return makeJsonResponse({
          id: 'bk-201',
          status: 'confirmed',
          user_details: { email: 'registered@example.com' },
        });
      }
      if (url === 'https://api.resend.com/emails') {
        return makeJsonResponse({ id: 'email_msg_1' });
      }
      if (url.includes('graph.facebook.com')) {
        return makeJsonResponse({ messages: [{ id: 'wamid_1' }] });
      }
      return makeJsonResponse({}, 404);
    }) as typeof fetch;

    const futureDate = getIstDateString(7);
    const expectedReminderDate = getDayBeforeDate(futureDate);

    const buildReq = () =>
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: 'bk-201',
          bookingReference: 'PUN-201',
          userId: 42,
          customerName: 'Meera Menon',
          customerPhone: '9847012345',
          astrologerName: 'Acharya Dev',
          bookingDate: futureDate,
          timeSlot: '16:30',
          durationMinutes: 30,
          amount: 500,
          language: 'Malayalam',
          topic: 'Marriage & Relationships',
        }),
      });

    // First call sends both Email & WhatsApp and schedules day-before reminder
    const res1 = await notifyPost(buildReq());
    const json1 = (await res1.json()) as Record<string, unknown>;
    assert.equal(res1.status, 200);
    assert.equal(json1.ok, true);
    assert.equal(json1.duplicate, false);
    assert.equal((json1.email as { status: string }).status, 'sent');
    assert.equal((json1.whatsapp as { status: string }).status, 'sent');
    assert.equal((json1.reminder as { scheduled: boolean }).scheduled, true);
    assert.equal((json1.reminder as { reminderDate: string }).reminderDate, expectedReminderDate);

    // Verify WhatsApp used approved Meta template with 5 parameters
    const waCall = calls.find((c) => c.url.includes('graph.facebook.com'));
    assert.ok(waCall);
    const waBody = JSON.parse(waCall.body) as {
      to: string;
      type: string;
      template: { name: string; components: { parameters: { text: string }[] }[] };
    };
    assert.equal(waBody.to, '919847012345');
    assert.equal(waBody.type, 'template');
    assert.equal(waBody.template.name, 'punyam_booking_confirmed');
    assert.equal(waBody.template.components[0].parameters.length, 5);

    // Verify Email resolved customer's registered email from Django backend
    const emailCall = calls.find((c) => c.url === 'https://api.resend.com/emails');
    assert.ok(emailCall);
    const emailBody = JSON.parse(emailCall.body) as { to: string[] };
    assert.deepEqual(emailBody.to, ['registered@example.com']);

    // Second call for the SAME bookingId must be blocked as duplicate (no resend!)
    const res2 = await notifyPost(buildReq());
    const json2 = (await res2.json()) as Record<string, unknown>;
    assert.equal(res2.status, 200);
    assert.equal(json2.duplicate, true);
    assert.equal(calls.filter((c) => c.url === 'https://api.resend.com/emails').length, 1);
    assert.equal(calls.filter((c) => c.url.includes('graph.facebook.com')).length, 1);
  } finally {
    env.restore();
  }
});

test('4. Cancelled bookings are excluded before reminder sending', async () => {
  const env = createTempEnv();
  const upstashMock = createInMemoryUpstashMock();
  let emailSends = 0;
  let waSends = 0;

  try {
    process.env.UPSTASH_REDIS_REST_URL = 'https://mock-upstash.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    process.env.CRON_SECRET = 'super-secret-cron';
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '123456789';
    process.env.WHATSAPP_ACCESS_TOKEN = 'wa_test_token';

    let bookingStatus = 'confirmed';
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const body = typeof init?.body === 'string' ? init.body : '';

      if (url === 'https://mock-upstash.test') return upstashMock(body);
      if (url.includes('/api/bookings/bk-cancel/')) {
        return makeJsonResponse({ id: 'bk-cancel', status: bookingStatus });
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

    const futureDate = getIstDateString(7);
    const reminderDate = getDayBeforeDate(futureDate);

    // Schedule booking
    await notifyPost(
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: 'bk-cancel',
          bookingReference: 'PUN-CANCEL',
          customerName: 'Suresh Pillai',
          customerEmail: 'suresh@example.com',
          customerPhone: '9847099999',
          astrologerName: 'Pandit Sharma',
          bookingDate: futureDate,
          timeSlot: '11:00',
        }),
      })
    );

    // Unauthorized cron call rejected with 401
    const unauthRes = await sendRemindersGet(
      new NextRequest(`https://punyam.store/api/bookings/send-reminders/?date=${reminderDate}`)
    );
    assert.equal(unauthRes.status, 401);

    // Booking is later cancelled in Django before reminder date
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

    const stored = await getScheduledBookingRecord('bk-cancel');
    assert.equal(stored?.status, 'cancelled');
  } finally {
    env.restore();
  }
});

test('5. Partial notification failure retries ONLY the failed channel without duplicating the succeeded channel, and concurrent crons never double-send', async () => {
  const env = createTempEnv();
  const upstashMock = createInMemoryUpstashMock();
  let emailReminderCount = 0;
  let waReminderAttempts = 0;
  let waReminderSuccess = 0;
  let failWhatsAppReminder = true;

  try {
    process.env.UPSTASH_REDIS_REST_URL = 'https://mock-upstash.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    process.env.CRON_SECRET = 'cron-key-123';
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '123456789';
    process.env.WHATSAPP_ACCESS_TOKEN = 'wa_test_token';
    process.env.WHATSAPP_CONFIRMATION_TEMPLATE = 'punyam_confirm';
    process.env.WHATSAPP_REMINDER_TEMPLATE = 'punyam_remind';

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const body = typeof init?.body === 'string' ? init.body : '';

      if (url === 'https://mock-upstash.test') return upstashMock(body);
      if (url.includes('/api/bookings/bk-retry/')) {
        return makeJsonResponse({ id: 'bk-retry', status: 'confirmed' });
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

    const futureDate = getIstDateString(7);
    const reminderDate = getDayBeforeDate(futureDate);

    // Book consultation for next week
    await notifyPost(
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: 'bk-retry',
          bookingReference: 'PUN-RETRY',
          customerName: 'Lakshmi Varma',
          customerEmail: 'lakshmi@example.com',
          customerPhone: '9847055555',
          astrologerName: 'Sri Narayanan',
          bookingDate: futureDate,
          timeSlot: '18:00',
        }),
      })
    );

    const makeCronReq = () =>
      new NextRequest(`https://punyam.store/api/bookings/send-reminders/?date=${reminderDate}`, {
        headers: { Authorization: 'Bearer cron-key-123' },
      });

    // Attempt 1: Email succeeds, WhatsApp fails -> stays scheduled for retry, email timestamp saved
    const run1Res = await sendRemindersGet(makeCronReq());
    const run1 = (await run1Res.json()) as { partialRetryPending: number; sent: number };
    assert.equal(run1.partialRetryPending, 1);
    assert.equal(run1.sent, 0);
    assert.equal(emailReminderCount, 1);
    assert.equal(waReminderAttempts, 1);
    assert.equal(waReminderSuccess, 0);

    const midState = await getScheduledBookingRecord('bk-retry');
    assert.equal(midState?.status, 'scheduled');
    assert.ok(midState?.reminderEmailSentAt);
    assert.equal(midState?.reminderWhatsAppSentAt, null);
    assert.equal(midState?.reminderSentAt, null);

    // Attempt 2: WhatsApp recovers AND two concurrent cron executions race at the same instant!
    failWhatsAppReminder = false;
    const [raceA, raceB] = await Promise.all([
      sendRemindersGet(makeCronReq()),
      sendRemindersGet(makeCronReq()),
    ]);
    const raceAJson = (await raceA.json()) as { sent: number; skipped: number };
    const raceBJson = (await raceB.json()) as { sent: number; skipped: number };

    // Exactly ONE of the concurrent runs delivers the retry; the other skips via atomic lock!
    assert.equal(raceAJson.sent + raceBJson.sent, 1);
    assert.equal(raceAJson.skipped + raceBJson.skipped, 1);
    // Email was NEVER resent (still 1); WhatsApp succeeded ONCE!
    assert.equal(emailReminderCount, 1);
    assert.equal(waReminderSuccess, 1);

    const finalState = await getScheduledBookingRecord('bk-retry');
    assert.equal(finalState?.status, 'sent');
    assert.ok(finalState?.reminderSentAt);

    // Attempt 3: Subsequent cron run matches 0 pending reminders
    const run3Res = await sendRemindersGet(makeCronReq());
    const run3 = (await run3Res.json()) as { matched: number; sent: number };
    assert.equal(run3.matched, 0);
    assert.equal(run3.sent, 0);
  } finally {
    env.restore();
  }
});

test('6. Local file fallback works cleanly when Redis is unset and today bookings skip past reminder', async () => {
  const env = createTempEnv();
  const tempDir = await mkdtemp(path.join(os.tmpdir(), 'punyam-reminders-'));
  try {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    process.env.BOOKING_REMINDERS_FILE = path.join(tempDir, 'reminders.json');
    process.env.RESEND_API_KEY = 're_local_test';

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url === 'https://api.resend.com/emails') {
        return makeJsonResponse({ id: 'local_em_1' });
      }
      return makeJsonResponse({}, 404);
    }) as typeof fetch;

    const todayIst = getIstDateString(0);
    const res = await notifyPost(
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: 'bk-today',
          bookingReference: 'PUN-TODAY',
          customerName: 'Rahul Das',
          customerEmail: 'rahul@example.com',
          customerPhone: '9876500001',
          astrologerName: 'Pandit Nair',
          bookingDate: todayIst,
          timeSlot: '19:00',
        }),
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

    const stored = await getScheduledBookingRecord('bk-today');
    assert.equal(stored?.status, 'not-applicable');
    assert.ok(stored?.confirmationSentAt);
  } finally {
    env.restore();
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('7. When CustomUser.phone and Booking.contact_phone differ, WhatsApp sends ONLY to Booking.contact_phone (confirmation & reminder) while Email uses CustomUser.email', async () => {
  const env = createTempEnv();
  const upstashMock = createInMemoryUpstashMock();
  const whatsappRecipients: string[] = [];
  const emailRecipients: string[] = [];

  try {
    process.env.UPSTASH_REDIS_REST_URL = 'https://mock-upstash.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    process.env.CRON_SECRET = 'cron-phone-test';
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.EMAIL_FROM = 'Punyam Astrology <noreply@punyam.store>';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '123456789';
    process.env.WHATSAPP_ACCESS_TOKEN = 'wa_test_token';
    process.env.WHATSAPP_CONFIRMATION_TEMPLATE = 'punyam_confirm';
    process.env.WHATSAPP_REMINDER_TEMPLATE = 'punyam_remind';

    const customUserPhone = '+918888800000';
    const bookingContactPhone = '+919999911111';
    const customUserEmail = 'account-owner@example.com';

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const body = typeof init?.body === 'string' ? init.body : '';

      if (url === 'https://mock-upstash.test') return upstashMock(body);
      if (url.includes('/api/bookings/bk-diff-phone/')) {
        return makeJsonResponse({
          id: 'bk-diff-phone',
          status: 'confirmed',
          contact_phone: bookingContactPhone,
          user_details: {
            email: customUserEmail,
            phone: customUserPhone,
          },
        });
      }
      if (url.includes('/api/auth/profile/')) {
        return makeJsonResponse({
          id: 77,
          email: customUserEmail,
          phone: customUserPhone,
        });
      }
      if (url === 'https://api.resend.com/emails') {
        const parsed = JSON.parse(body) as { to: string[] };
        emailRecipients.push(...parsed.to);
        return makeJsonResponse({ id: `em_${emailRecipients.length}` });
      }
      if (url.includes('graph.facebook.com')) {
        const parsed = JSON.parse(body) as { to: string };
        whatsappRecipients.push(parsed.to);
        return makeJsonResponse({ messages: [{ id: `wa_${whatsappRecipients.length}` }] });
      }
      return makeJsonResponse({}, 404);
    }) as typeof fetch;

    const futureDate = getIstDateString(7);
    const reminderDate = getDayBeforeDate(futureDate);

    // 1. Booking confirmation (even without phone in body, must resolve Booking.contact_phone, NOT CustomUser.phone)
    const confirmRes = await notifyPost(
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: 'bk-diff-phone',
          bookingReference: 'PUN-DIFF-PHONE',
          userId: 77,
          customerName: 'Ananya Krishnan',
          astrologerName: 'Acharya Vishnu',
          bookingDate: futureDate,
          timeSlot: '15:00',
        }),
      })
    );
    const confirmJson = (await confirmRes.json()) as {
      ok: boolean;
      email: { status: string };
      whatsapp: { status: string };
    };
    assert.equal(confirmRes.status, 200);
    assert.equal(confirmJson.email.status, 'sent');
    assert.equal(confirmJson.whatsapp.status, 'sent');

    // 2. Day-before reminder via cron
    const reminderRes = await sendRemindersGet(
      new NextRequest(`https://punyam.store/api/bookings/send-reminders/?date=${reminderDate}`, {
        headers: { Authorization: 'Bearer cron-phone-test' },
      })
    );
    const reminderJson = (await reminderRes.json()) as { sent: number };
    assert.equal(reminderRes.status, 200);
    assert.equal(reminderJson.sent, 1);

    // WhatsApp was sent ONLY to Booking.contact_phone (919999911111) for both confirmation & reminder
    assert.deepEqual(whatsappRecipients, ['919999911111', '919999911111']);
    assert.equal(whatsappRecipients.includes('918888800000'), false);

    // Email was sent to CustomUser.email for both confirmation & reminder
    assert.deepEqual(emailRecipients, [customUserEmail, customUserEmail]);
  } finally {
    env.restore();
  }
});

test('8. When Booking.contact_phone is missing, WhatsApp is safely skipped (NEVER substitutes CustomUser.phone) while Email still sends to CustomUser.email', async () => {
  const env = createTempEnv();
  const upstashMock = createInMemoryUpstashMock();
  let whatsappApiCalls = 0;
  const emailRecipients: string[] = [];

  try {
    process.env.UPSTASH_REDIS_REST_URL = 'https://mock-upstash.test';
    process.env.UPSTASH_REDIS_REST_TOKEN = 'test-token';
    process.env.CRON_SECRET = 'cron-missing-phone';
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.WHATSAPP_PHONE_NUMBER_ID = '123456789';
    process.env.WHATSAPP_ACCESS_TOKEN = 'wa_test_token';

    const customUserEmail = 'email-only-user@example.com';

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const body = typeof init?.body === 'string' ? init.body : '';

      if (url === 'https://mock-upstash.test') return upstashMock(body);
      if (url.includes('/api/bookings/bk-no-contact-phone/')) {
        return makeJsonResponse({
          id: 'bk-no-contact-phone',
          status: 'confirmed',
          contact_phone: null,
          user_details: {
            email: customUserEmail,
            phone: '+918888800000', // CustomUser.phone exists, MUST NOT be used!
          },
        });
      }
      if (url.includes('/api/auth/profile/')) {
        return makeJsonResponse({
          id: 88,
          email: customUserEmail,
          phone: '+918888800000',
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

    const futureDate = getIstDateString(7);
    const reminderDate = getDayBeforeDate(futureDate);

    // 1. Booking confirmation
    const confirmRes = await notifyPost(
      new NextRequest('https://punyam.store/api/bookings/notify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: 'bk-no-contact-phone',
          bookingReference: 'PUN-NO-PHONE',
          userId: 88,
          customerName: 'Devika Ramesh',
          astrologerName: 'Acharya Vishnu',
          bookingDate: futureDate,
          timeSlot: '10:30',
        }),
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

    // 2. Day-before reminder via cron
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

    // Zero WhatsApp API calls made; Email delivered both times to CustomUser.email
    assert.equal(whatsappApiCalls, 0);
    assert.deepEqual(emailRecipients, [customUserEmail, customUserEmail]);
  } finally {
    env.restore();
  }
});

