export interface BookingNotificationPayload {
  bookingId: string;
  bookingReference: string;
  userId?: number | null;
  customerName: string;
  customerEmail?: string;
  contactPhone?: string;
  customerPhone?: string;
  astrologerName: string;
  bookingDate: string; // YYYY-MM-DD (Asia/Kolkata)
  timeSlot: string; // e.g. "16:00" or "4:00 PM"
  durationMinutes?: number;
  amount?: number;
  language?: string;
  topic?: string;
  paymentId?: string;
}

export type NotificationKind = 'confirmation' | 'reminder';

export interface ChannelDeliveryResult {
  status: 'sent' | 'skipped' | 'failed';
  provider: string;
  id?: string;
  reason?: string;
}

export interface DjangoBookingDetails {
  id: string;
  booking_reference?: string;
  user?: number;
  user_details?: {
    id?: number;
    email?: string | null;
    first_name?: string | null;
    last_name?: string | null;
    phone?: string | null;
  } | null;
  astrologer?: number;
  astrologer_details?: {
    id?: number;
    name?: string | null;
  } | null;
  language?: number;
  language_details?: {
    name?: string | null;
  } | null;
  topic?: number;
  topic_details?: {
    name?: string | null;
  } | null;
  time_slot?: number;
  time_slot_details?: {
    date?: string | null;
    time?: string | null;
    start_time?: string | null;
  } | null;
  consultation_type?: string | null;
  duration_minutes?: number | null;
  amount?: string | number | null;
  status?: string | null;
  payment_id?: string | null;
  payment_completed_at?: string | null;
  contact_phone?: string | null;
  notes?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export function getDjangoBackendUrl(): string {
  const explicit = (process.env.DJANGO_BACKEND_URL || '').trim().replace(/\/+$/, '');
  if (explicit) return explicit;

  const agoraUpstream = (process.env.AGORA_TOKEN_UPSTREAM_URL || '').trim();
  if (agoraUpstream) {
    try {
      return new URL(agoraUpstream).origin;
    } catch {
      // Ignore invalid URL
    }
  }

  return '';
}

function escHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Strips formatting from an international phone number to digits-only E.164 without '+'.
 * Never hardcodes or prepends any country calling code.
 */
export function normalizeWhatsAppDigits(raw?: string | null): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return '';
  return digits;
}

export function formatBookingDateReadable(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return dateStr;
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0));
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(dt);
}

export function formatTimeSlotReadable(slot: string): string {
  const trimmed = (slot || '').trim();
  if (!trimmed) return 'Scheduled Time';
  if (/am|pm/i.test(trimmed)) return trimmed.includes('IST') ? trimmed : `${trimmed} IST`;
  const m = /^(\d{1,2}):(\d{2})/.exec(trimmed);
  if (!m) return trimmed;
  let hh = Number(m[1]);
  const mm = m[2];
  const suffix = hh >= 12 ? 'PM' : 'AM';
  hh = hh % 12 || 12;
  return `${hh}:${mm} ${suffix} IST`;
}

/**
 * Fetches the authoritative booking record from Django `GET /api/bookings/{booking_id}/`.
 */
export async function fetchDjangoBookingDetails(
  bookingId: string,
  authHeader?: string | null
): Promise<{
  notFound: boolean;
  hasContactPhoneField: boolean;
  booking: DjangoBookingDetails | null;
}> {
  const backendUrl = getDjangoBackendUrl();
  if (!backendUrl || !bookingId) {
    return { notFound: false, hasContactPhoneField: false, booking: null };
  }

  const requestHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
  if (authHeader && authHeader.trim()) {
    requestHeaders['Authorization'] = authHeader.trim();
  }

  try {
    let res = await fetch(
      `${backendUrl}/api/bookings/${encodeURIComponent(bookingId)}/`,
      {
        headers: requestHeaders,
        cache: 'no-store',
      }
    );
    if (res.status === 401 && requestHeaders['Authorization']) {
      res = await fetch(
        `${backendUrl}/api/bookings/${encodeURIComponent(bookingId)}/`,
        {
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
        }
      );
    }
    if (res.status === 404) {
      return { notFound: true, hasContactPhoneField: false, booking: null };
    }
    if (!res.ok) {
      return { notFound: false, hasContactPhoneField: false, booking: null };
    }
    const raw = (await res.json()) as Record<string, unknown>;
    return {
      notFound: false,
      hasContactPhoneField: 'contact_phone' in raw,
      booking: raw as unknown as DjangoBookingDetails,
    };
  } catch {
    return { notFound: false, hasContactPhoneField: false, booking: null };
  }
}

/**
 * Resolves customer contact details strictly from their authoritative sources:
 * - WhatsApp phone: ONLY `Booking.contact_phone` (from `GET /api/bookings/{bookingId}/`
 *   or the booking-entered `contactPhone`). NEVER substitutes `CustomUser.phone`.
 * - Email: `CustomUser.email` (from `existingEmail`, `Booking.user_details.email`,
 *   `/api/auth/profile/?user_id={userId}`, or `/api/users/{userId}/`).
 */
export async function resolveCustomerContact(options: {
  bookingId?: string;
  userId?: number | null;
  existingEmail?: string;
  existingContactPhone?: string;
  authHeader?: string | null;
  prefetchedBooking?: {
    hasContactPhoneField: boolean;
    booking: DjangoBookingDetails | null;
  };
}): Promise<{ email: string; contactPhone: string }> {
  let email = (options.existingEmail || '').trim();
  let contactPhone = (options.existingContactPhone || '').trim();

  // 1. Read authoritative `Booking.contact_phone` and `user_details.email` from Booking record
  const bookingLookup =
    options.prefetchedBooking ??
    (options.bookingId
      ? await fetchDjangoBookingDetails(options.bookingId, options.authHeader)
      : { hasContactPhoneField: false, booking: null });

  if (bookingLookup.booking) {
    // Authoritative WhatsApp source: ONLY Booking.contact_phone (never user_details.phone / CustomUser.phone)
    if (bookingLookup.hasContactPhoneField) {
      contactPhone =
        typeof bookingLookup.booking.contact_phone === 'string'
          ? bookingLookup.booking.contact_phone.trim()
          : '';
    }

    if (!email) {
      const foundEmail = bookingLookup.booking.user_details?.email;
      if (typeof foundEmail === 'string' && foundEmail.includes('@')) {
        email = foundEmail.trim();
      }
    }
  }

  // 2. If email is still missing, resolve CustomUser.email only (NEVER read CustomUser.phone)
  const backendUrl = getDjangoBackendUrl();
  if (!email && backendUrl && options.userId && Number.isInteger(Number(options.userId))) {
    const userUrls = [
      `${backendUrl}/api/auth/profile/?user_id=${encodeURIComponent(String(options.userId))}`,
      `${backendUrl}/api/users/${encodeURIComponent(String(options.userId))}/`,
    ];
    const userHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
    if (options.authHeader && options.authHeader.trim()) {
      userHeaders['Authorization'] = options.authHeader.trim();
    }

    for (const url of userUrls) {
      if (email) break;
      try {
        let res = await fetch(url, {
          headers: userHeaders,
          cache: 'no-store',
        });
        if (res.status === 401 && userHeaders['Authorization']) {
          res = await fetch(url, {
            headers: { 'Content-Type': 'application/json' },
            cache: 'no-store',
          });
        }
        if (!res.ok) continue;
        const data = (await res.json()) as Record<string, unknown>;
        const nestedUser =
          data && typeof data.user === 'object' && data.user !== null
            ? (data.user as Record<string, unknown>)
            : null;
        const foundEmail = data.email || nestedUser?.email;
        if (typeof foundEmail === 'string' && foundEmail.includes('@')) {
          email = foundEmail.trim();
        }
      } catch {
        // Try next user endpoint
      }
    }
  }

  return { email, contactPhone };
}

function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://punyam.store').trim().replace(/\/+$/, '');
}

export function buildEmailContent(
  kind: NotificationKind,
  payload: BookingNotificationPayload,
  reminderDate?: string | null
): { subject: string; html: string; text: string } {
  const readableDate = formatBookingDateReadable(payload.bookingDate);
  const readableTime = formatTimeSlotReadable(payload.timeSlot);
  const duration = Number(payload.durationMinutes) > 0 ? Number(payload.durationMinutes) : null;
  const amount = Number(payload.amount) > 0 ? Number(payload.amount) : null;
  const dashboardUrl = `${getSiteUrl()}/dashboard`;
  const callUrl = `${getSiteUrl()}/call/${encodeURIComponent(payload.bookingId)}`;

  const isReminder = kind === 'reminder';
  const subject = isReminder
    ? `Reminder: Your Punyam Consultation is Tomorrow (${readableDate})`
    : `Booking Confirmed — Punyam Astrology Consultation (${payload.bookingReference})`;

  const heading = isReminder
    ? 'Consultation Reminder — Tomorrow!'
    : 'Your Consultation is Confirmed';

  const intro = isReminder
    ? `Namaste ${payload.customerName}, this is a friendly reminder that your Vedic Astrology consultation with ${payload.astrologerName} is scheduled for tomorrow.`
    : `Namaste ${payload.customerName}, thank you for booking with Punyam. Your Vedic Astrology consultation with ${payload.astrologerName} has been confirmed.`;

  const reminderNoteHtml =
    !isReminder && reminderDate
      ? `<p style="margin:14px 0 0;padding:10px 14px;background:#faf6f0;border:1px solid #e5d8be;border-radius:6px;font-size:13px;color:#6b5e4c;">
           We will also send you an automatic reminder on <strong>${escHtml(formatBookingDateReadable(reminderDate))}</strong> at 9:00 AM IST (one day before your consultation).
         </p>`
      : '';

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:24px;background:#faf6f0;font-family:Arial,Helvetica,sans-serif;color:#2c241b;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e5d8be;border-radius:12px;overflow:hidden;">
    <div style="background:#b5843c;padding:22px 28px;color:#ffffff;">
      <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;opacity:0.9;">PUNYAM SACRED VEDIC ASTROLOGY</div>
      <h1 style="margin:6px 0 0;font-size:22px;font-weight:700;color:#ffffff;">${escHtml(heading)}</h1>
    </div>

    <div style="padding:26px 28px;">
      <p style="margin:0 0 18px;font-size:14.5px;line-height:1.65;color:#4a4238;">${escHtml(intro)}</p>

      <table style="width:100%;border-collapse:collapse;border:1px solid #e6dac2;border-radius:8px;overflow:hidden;font-size:14px;">
        <tr style="background:#faf6f0;">
          <td style="padding:10px 14px;color:#7c6d58;border-bottom:1px solid #eee5d5;width:42%;">Booking Reference</td>
          <td style="padding:10px 14px;font-weight:700;color:#2c241b;border-bottom:1px solid #eee5d5;">${escHtml(payload.bookingReference)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;color:#7c6d58;border-bottom:1px solid #eee5d5;">Customer Name</td>
          <td style="padding:10px 14px;font-weight:600;color:#2c241b;border-bottom:1px solid #eee5d5;">${escHtml(payload.customerName)}</td>
        </tr>
        <tr style="background:#faf6f0;">
          <td style="padding:10px 14px;color:#7c6d58;border-bottom:1px solid #eee5d5;">Astrologer</td>
          <td style="padding:10px 14px;font-weight:600;color:#2c241b;border-bottom:1px solid #eee5d5;">${escHtml(payload.astrologerName)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;color:#7c6d58;border-bottom:1px solid #eee5d5;">Consultation Date</td>
          <td style="padding:10px 14px;font-weight:600;color:#2c241b;border-bottom:1px solid #eee5d5;">${escHtml(readableDate)}</td>
        </tr>
        <tr style="background:#faf6f0;">
          <td style="padding:10px 14px;color:#7c6d58;border-bottom:1px solid #eee5d5;">Time Slot (IST)</td>
          <td style="padding:10px 14px;font-weight:600;color:#2c241b;border-bottom:1px solid #eee5d5;">${escHtml(readableTime)}</td>
        </tr>
        ${
          duration
            ? `<tr>
                <td style="padding:10px 14px;color:#7c6d58;border-bottom:1px solid #eee5d5;">Duration</td>
                <td style="padding:10px 14px;font-weight:600;color:#2c241b;border-bottom:1px solid #eee5d5;">${duration} mins</td>
              </tr>`
            : ''
        }
        ${
          payload.language
            ? `<tr style="background:#faf6f0;">
                <td style="padding:10px 14px;color:#7c6d58;border-bottom:1px solid #eee5d5;">Language</td>
                <td style="padding:10px 14px;font-weight:600;color:#2c241b;border-bottom:1px solid #eee5d5;">${escHtml(payload.language)}</td>
              </tr>`
            : ''
        }
        ${
          payload.topic
            ? `<tr>
                <td style="padding:10px 14px;color:#7c6d58;border-bottom:1px solid #eee5d5;">Topic</td>
                <td style="padding:10px 14px;font-weight:600;color:#2c241b;border-bottom:1px solid #eee5d5;">${escHtml(payload.topic)}</td>
              </tr>`
            : ''
        }
        ${
          amount
            ? `<tr style="background:#faf6f0;">
                <td style="padding:10px 14px;color:#7c6d58;">Amount Paid</td>
                <td style="padding:10px 14px;font-weight:700;color:#1f7a44;">₹${amount}</td>
              </tr>`
            : ''
        }
      </table>

      ${reminderNoteHtml}

      <div style="margin:22px 0 8px;text-align:center;">
        <a href="${escHtml(dashboardUrl)}" style="display:inline-block;padding:12px 26px;background:#b5843c;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700;font-size:14px;">
          Open Punyam Dashboard
        </a>
      </div>

      <p style="margin:14px 0 0;font-size:12.5px;line-height:1.6;color:#6b5e4c;text-align:center;">
        You can join your video consultation from your dashboard (or <a href="${escHtml(callUrl)}" style="color:#9c6c26;">direct call link</a>) starting 5 minutes before the scheduled time.
      </p>
    </div>

    <div style="padding:14px 28px;background:#faf6f0;border-top:1px solid #e6dac2;font-size:11.5px;color:#8a785f;text-align:center;">
      Punyam Store &bull; www.punyam.store &bull; support@punyam.store
    </div>
  </div>
</body>
</html>`.trim();

  const textLines = [
    heading,
    '',
    intro,
    '',
    `Booking Reference: ${payload.bookingReference}`,
    `Customer Name: ${payload.customerName}`,
    `Astrologer: ${payload.astrologerName}`,
    `Consultation Date: ${readableDate}`,
    `Time Slot: ${readableTime}`,
    duration ? `Duration: ${duration} mins` : '',
    payload.language ? `Language: ${payload.language}` : '',
    payload.topic ? `Topic: ${payload.topic}` : '',
    amount ? `Amount Paid: ₹${amount}` : '',
    !isReminder && reminderDate
      ? `\nReminder Scheduled: You will also receive a reminder on ${formatBookingDateReadable(reminderDate)} at 9:00 AM IST.`
      : '',
    '',
    `Dashboard Link: ${dashboardUrl}`,
    `Direct Call Link: ${callUrl}`,
  ].filter(Boolean);

  return { subject, html, text: textLines.join('\n') };
}

export function buildWhatsAppMessageText(
  kind: NotificationKind,
  payload: BookingNotificationPayload,
  reminderDate?: string | null
): string {
  const readableDate = formatBookingDateReadable(payload.bookingDate);
  const readableTime = formatTimeSlotReadable(payload.timeSlot);
  const duration = Number(payload.durationMinutes) > 0 ? Number(payload.durationMinutes) : null;
  const amount = Number(payload.amount) > 0 ? Number(payload.amount) : null;
  const dashboardUrl = `${getSiteUrl()}/dashboard`;
  const callUrl = `${getSiteUrl()}/call/${encodeURIComponent(payload.bookingId)}`;

  const detailsLines = [
    `• *Booking Ref:* ${payload.bookingReference}`,
    `• *Customer:* ${payload.customerName}`,
    `• *Astrologer:* ${payload.astrologerName}`,
    `• *Date:* ${readableDate}`,
    `• *Time:* ${readableTime}`,
    duration ? `• *Duration:* ${duration} mins` : '',
    payload.language ? `• *Language:* ${payload.language}` : '',
    payload.topic ? `• *Topic:* ${payload.topic}` : '',
    amount ? `• *Amount Paid:* ₹${amount}` : '',
  ].filter(Boolean);

  if (kind === 'reminder') {
    return [
      `🙏 *Namaste ${payload.customerName}!*`,
      '',
      `⏰ *Reminder: Your Punyam Consultation is Tomorrow*`,
      ...detailsLines,
      '',
      `Join from your dashboard (5 mins before start): ${dashboardUrl}`,
      `Direct Call Link: ${callUrl}`,
    ].join('\n');
  }

  return [
    `🙏 *Namaste ${payload.customerName}!*`,
    '',
    `✅ *Your Punyam Consultation Booking is Confirmed*`,
    ...detailsLines,
    reminderDate
      ? `\n🔔 You will also receive a reminder on ${formatBookingDateReadable(reminderDate)} at 9:00 AM IST (1 day before).`
      : '',
    '',
    `Dashboard Link: ${dashboardUrl}`,
    `Direct Call Link: ${callUrl}`,
  ]
    .filter((line) => line !== '')
    .join('\n');
}

async function deliverEmailMessage(options: {
  toEmail: string;
  recipientName: string;
  subject: string;
  html: string;
  text: string;
  webhookType: string;
  webhookMetadata?: unknown;
}): Promise<ChannelDeliveryResult> {
  const toEmail = (options.toEmail || '').trim();
  if (!toEmail || !toEmail.includes('@')) {
    return {
      status: 'skipped',
      provider: 'none',
      reason: 'Customer email address is missing',
    };
  }

  const fromAddress = (process.env.EMAIL_FROM || 'Punyam Astrology <onboarding@resend.dev>').trim();

  // 1. Resend REST API
  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendApiKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [toEmail],
          subject: options.subject,
          html: options.html,
          text: options.text,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
      if (!res.ok) {
        return {
          status: 'failed',
          provider: 'resend',
          reason: json.message || `Resend HTTP ${res.status}`,
        };
      }
      return { status: 'sent', provider: 'resend', id: json.id };
    } catch (err) {
      return {
        status: 'failed',
        provider: 'resend',
        reason: err instanceof Error ? err.message : 'Resend request failed',
      };
    }
  }

  // 2. Brevo REST API
  const brevoApiKey = (process.env.BREVO_API_KEY || '').trim();
  if (brevoApiKey) {
    try {
      const senderMatch = /^(.*)<(.+)>$/.exec(fromAddress);
      const senderName = senderMatch ? senderMatch[1].trim() || 'Punyam Astrology' : 'Punyam Astrology';
      const senderEmail = senderMatch ? senderMatch[2].trim() : fromAddress;

      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoApiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email: toEmail, name: options.recipientName }],
          subject: options.subject,
          htmlContent: options.html,
          textContent: options.text,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { messageId?: string; message?: string };
      if (!res.ok) {
        return {
          status: 'failed',
          provider: 'brevo',
          reason: json.message || `Brevo HTTP ${res.status}`,
        };
      }
      return { status: 'sent', provider: 'brevo', id: json.messageId };
    } catch (err) {
      return {
        status: 'failed',
        provider: 'brevo',
        reason: err instanceof Error ? err.message : 'Brevo request failed',
      };
    }
  }

  // 3. Custom Email Webhook (Hostinger PHP / n8n / Make)
  const emailWebhookUrl = (process.env.EMAIL_WEBHOOK_URL || '').trim();
  if (emailWebhookUrl) {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const secret = (process.env.EMAIL_WEBHOOK_SECRET || '').trim();
      if (secret) headers['Authorization'] = `Bearer ${secret}`;

      const res = await fetch(emailWebhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          type: options.webhookType,
          to: toEmail,
          customerName: options.recipientName,
          subject: options.subject,
          html: options.html,
          text: options.text,
          booking: options.webhookMetadata,
        }),
      });
      if (!res.ok) {
        return {
          status: 'failed',
          provider: 'webhook',
          reason: `Email webhook HTTP ${res.status}`,
        };
      }
      return { status: 'sent', provider: 'webhook' };
    } catch (err) {
      return {
        status: 'failed',
        provider: 'webhook',
        reason: err instanceof Error ? err.message : 'Email webhook request failed',
      };
    }
  }

  return {
    status: 'skipped',
    provider: 'none',
    reason: 'No email provider configured (set RESEND_API_KEY, BREVO_API_KEY, or EMAIL_WEBHOOK_URL)',
  };
}

/**
 * Sends booking confirmation or day-before reminder email via the first configured provider:
 * 1. Resend (RESEND_API_KEY)
 * 2. Brevo (BREVO_API_KEY)
 * 3. Custom Email Webhook (EMAIL_WEBHOOK_URL)
 */
export async function sendBookingEmail(
  kind: NotificationKind,
  payload: BookingNotificationPayload,
  reminderDate?: string | null
): Promise<ChannelDeliveryResult> {
  const { subject, html, text } = buildEmailContent(kind, payload, reminderDate);
  return deliverEmailMessage({
    toEmail: payload.customerEmail || '',
    recipientName: payload.customerName,
    subject,
    html,
    text,
    webhookType: kind,
    webhookMetadata: payload,
  });
}

export interface ShopOrderEmailPayload {
  customerName: string;
  customerEmail: string;
  paymentId: string;
  orderId: string;
  items: Array<{ name?: string; title?: string; quantity?: number; price?: number | string }>;
  shippingAddress?: string;
}

/**
 * Sends an immediate payment & order confirmation email after successful shop Razorpay checkout.
 */
export async function sendShopOrderConfirmationEmail(
  payload: ShopOrderEmailPayload
): Promise<ChannelDeliveryResult> {
  const safeName = (payload.customerName || 'Customer').trim();
  const orderRef = (payload.orderId || payload.paymentId || 'Order').trim();
  const subtotal = payload.items.reduce((sum, item) => {
    const qty = Number(item.quantity) || 1;
    const price = Number(item.price) || 0;
    return sum + qty * price;
  }, 0);
  const tax = subtotal * 0.18;
  const shipping = subtotal > 0 ? 40 : 0;
  const totalPaid = Math.round(subtotal + tax + shipping);

  const itemRowsHtml = payload.items
    .map((item) => {
      const label = escHtml(item.name || item.title || 'Product');
      const qty = Number(item.quantity) || 1;
      const lineTotal = Math.round((Number(item.price) || 0) * qty);
      return `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #f0ece4;color:#222;font-size:14px;">${label} &times; ${qty}</td>
        <td style="padding:8px 0;border-bottom:1px solid #f0ece4;color:#222;font-size:14px;text-align:right;font-weight:600;">&#8377;${lineTotal}</td>
      </tr>`;
    })
    .join('');

  const itemLinesText = payload.items.map((item) => {
    const label = item.name || item.title || 'Product';
    const qty = Number(item.quantity) || 1;
    const lineTotal = Math.round((Number(item.price) || 0) * qty);
    return `- ${label} x ${qty}: ₹${lineTotal}`;
  });

  const subject = `Payment Confirmed — Punyam Store Order (${orderRef})`;
  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#f8f5ef;font-family:Arial,Helvetica,sans-serif;color:#222;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8f5ef;padding:24px 12px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #ece5d8;">
          <tr>
            <td style="background:#8ba145;padding:24px 28px;color:#ffffff;">
              <div style="font-size:12px;letter-spacing:1.4px;text-transform:uppercase;opacity:0.9;">Punyam Store</div>
              <h1 style="margin:6px 0 0;font-size:22px;font-weight:700;">Payment &amp; Order Confirmed</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;">
              <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#333;">
                Namaste ${escHtml(safeName)}, thank you for your payment! Your order with Punyam Store has been confirmed.
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#fbf9f4;border:1px solid #ede6d8;border-radius:10px;padding:12px 16px;margin-bottom:16px;">
                <tr>
                  <td style="padding:6px 0;color:#666;font-size:13px;">Order Reference</td>
                  <td style="padding:6px 0;color:#111;font-size:14px;font-weight:700;text-align:right;">${escHtml(orderRef)}</td>
                </tr>
                ${payload.paymentId ? `<tr>
                  <td style="padding:6px 0;color:#666;font-size:13px;">Payment ID</td>
                  <td style="padding:6px 0;color:#111;font-size:13px;font-weight:600;text-align:right;">${escHtml(payload.paymentId)}</td>
                </tr>` : ''}
                ${totalPaid > 0 ? `<tr>
                  <td style="padding:6px 0;color:#666;font-size:13px;">Total Paid</td>
                  <td style="padding:6px 0;color:#15803d;font-size:14px;font-weight:700;text-align:right;">&#8377;${totalPaid}</td>
                </tr>` : ''}
              </table>
              ${itemRowsHtml ? `<table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">${itemRowsHtml}</table>` : ''}
              ${payload.shippingAddress ? `<p style="margin:0 0 12px;font-size:13px;color:#555;"><strong>Shipping Address:</strong> ${escHtml(payload.shippingAddress)}</p>` : ''}
              <p style="margin:18px 0 0;font-size:12px;color:#777;line-height:1.5;">
                For assistance, reply to this email or contact support@punyam.store.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  const text = [
    'Payment & Order Confirmed — Punyam Store',
    '',
    `Namaste ${safeName}, thank you for your payment! Your order has been confirmed.`,
    `Order Reference: ${orderRef}`,
    payload.paymentId ? `Payment ID: ${payload.paymentId}` : '',
    totalPaid > 0 ? `Total Paid: ₹${totalPaid}` : '',
    '',
    ...itemLinesText,
    payload.shippingAddress ? `\nShipping Address: ${payload.shippingAddress}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return deliverEmailMessage({
    toEmail: payload.customerEmail,
    recipientName: safeName,
    subject,
    html,
    text,
    webhookType: 'order_confirmation',
    webhookMetadata: payload,
  });
}

/**
 * Sends booking confirmation or day-before reminder WhatsApp message via the first configured provider:
 * 1. Meta WhatsApp Cloud API (WHATSAPP_PHONE_NUMBER_ID + WHATSAPP_ACCESS_TOKEN)
 * 2. Twilio WhatsApp API (TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + TWILIO_WHATSAPP_FROM)
 * 3. Custom WhatsApp Webhook / BSP (WHATSAPP_WEBHOOK_URL — works with WATI, Interakt, AiSensy, n8n)
 */
export async function sendBookingWhatsApp(
  kind: NotificationKind,
  payload: BookingNotificationPayload,
  reminderDate?: string | null
): Promise<ChannelDeliveryResult> {
  const digits = normalizeWhatsAppDigits(payload.contactPhone ?? payload.customerPhone);
  if (!digits) {
    return {
      status: 'skipped',
      provider: 'none',
      reason: 'Booking contact_phone is missing; WhatsApp delivery skipped safely',
    };
  }

  const messageText = buildWhatsAppMessageText(kind, payload, reminderDate);
  const readableDate = formatBookingDateReadable(payload.bookingDate);
  const readableTime = formatTimeSlotReadable(payload.timeSlot);

  // 1. Meta Official WhatsApp Cloud API
  const waPhoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const waAccessToken = (process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  if (waPhoneNumberId && waAccessToken) {
    try {
      const apiVersion = (process.env.WHATSAPP_API_VERSION || 'v21.0').trim();
      const templateName =
        kind === 'reminder'
          ? (process.env.WHATSAPP_REMINDER_TEMPLATE || '').trim()
          : (process.env.WHATSAPP_CONFIRMATION_TEMPLATE || '').trim();
      const templateLang = (process.env.WHATSAPP_TEMPLATE_LANG || 'en').trim();

      const bodyPayload = templateName
        ? {
            messaging_product: 'whatsapp',
            to: digits,
            type: 'template',
            template: {
              name: templateName,
              language: { code: templateLang },
              components: [
                {
                  type: 'body',
                  parameters: [
                    { type: 'text', text: payload.customerName },
                    { type: 'text', text: payload.astrologerName },
                    { type: 'text', text: payload.bookingReference || payload.bookingId },
                    { type: 'text', text: readableDate },
                    { type: 'text', text: readableTime },
                  ],
                },
              ],
            },
          }
        : {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: digits,
            type: 'text',
            text: { preview_url: false, body: messageText },
          };

      const res = await fetch(
        `https://graph.facebook.com/${apiVersion}/${encodeURIComponent(waPhoneNumberId)}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${waAccessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(bodyPayload),
        }
      );

      const json = (await res.json().catch(() => ({}))) as {
        messages?: { id?: string }[];
        error?: { message?: string };
      };
      if (!res.ok) {
        return {
          status: 'failed',
          provider: 'meta-whatsapp-cloud',
          reason: json.error?.message || `Meta Cloud API HTTP ${res.status}`,
        };
      }
      return {
        status: 'sent',
        provider: 'meta-whatsapp-cloud',
        id: json.messages?.[0]?.id,
      };
    } catch (err) {
      return {
        status: 'failed',
        provider: 'meta-whatsapp-cloud',
        reason: err instanceof Error ? err.message : 'Meta WhatsApp request failed',
      };
    }
  }

  // 2. Twilio WhatsApp API
  const twilioSid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
  const twilioToken = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  const twilioFrom = (process.env.TWILIO_WHATSAPP_FROM || '').trim();
  if (twilioSid && twilioToken && twilioFrom) {
    try {
      const fromFormatted = twilioFrom.startsWith('whatsapp:') ? twilioFrom : `whatsapp:${twilioFrom}`;
      const contentSid =
        kind === 'reminder'
          ? (process.env.TWILIO_REMINDER_CONTENT_SID || '').trim()
          : (process.env.TWILIO_CONFIRMATION_CONTENT_SID || '').trim();

      const params = new URLSearchParams({
        From: fromFormatted,
        To: `whatsapp:+${digits}`,
      });

      if (contentSid) {
        params.set('ContentSid', contentSid);
        params.set(
          'ContentVariables',
          JSON.stringify({
            '1': payload.customerName,
            '2': payload.astrologerName,
            '3': readableDate,
            '4': readableTime,
            '5': payload.bookingReference,
          })
        );
      } else {
        params.set('Body', messageText);
      }

      const authHeader = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: params.toString(),
        }
      );

      const json = (await res.json().catch(() => ({}))) as { sid?: string; message?: string };
      if (!res.ok) {
        return {
          status: 'failed',
          provider: 'twilio-whatsapp',
          reason: json.message || `Twilio HTTP ${res.status}`,
        };
      }
      return { status: 'sent', provider: 'twilio-whatsapp', id: json.sid };
    } catch (err) {
      return {
        status: 'failed',
        provider: 'twilio-whatsapp',
        reason: err instanceof Error ? err.message : 'Twilio WhatsApp request failed',
      };
    }
  }

  // 3. Generic WhatsApp Webhook / Indian BSP (WATI, Interakt, AiSensy, n8n, Make)
  const waWebhookUrl = (process.env.WHATSAPP_WEBHOOK_URL || '').trim();
  if (waWebhookUrl) {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const secret = (process.env.WHATSAPP_WEBHOOK_SECRET || '').trim();
      if (secret) headers['Authorization'] = `Bearer ${secret}`;

      const res = await fetch(waWebhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          type: kind,
          phone: `+${digits}`,
          phoneDigits: digits,
          customerName: payload.customerName,
          bookingReference: payload.bookingReference,
          astrologerName: payload.astrologerName,
          bookingDate: payload.bookingDate,
          readableDate,
          timeSlot: readableTime,
          durationMinutes: payload.durationMinutes ?? null,
          language: payload.language || '',
          topic: payload.topic || '',
          amount: payload.amount ?? null,
          message: messageText,
        }),
      });
      if (!res.ok) {
        return {
          status: 'failed',
          provider: 'webhook',
          reason: `WhatsApp webhook HTTP ${res.status}`,
        };
      }
      return { status: 'sent', provider: 'webhook' };
    } catch (err) {
      return {
        status: 'failed',
        provider: 'webhook',
        reason: err instanceof Error ? err.message : 'WhatsApp webhook request failed',
      };
    }
  }

  return {
    status: 'skipped',
    provider: 'none',
    reason:
      'No WhatsApp provider configured (set WHATSAPP_PHONE_NUMBER_ID + WHATSAPP_ACCESS_TOKEN, Twilio, or WHATSAPP_WEBHOOK_URL)',
  };
}
