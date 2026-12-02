import crypto from "crypto";
import { NextRequest } from "next/server";
import {
  fetchDjangoBookingDetails,
  resolveCustomerContact,
  sendBookingEmail,
  type BookingNotificationPayload,
} from "../../../../lib/booking-notifications";
import {
  acquireNotificationLock,
  getDayBeforeDate,
  getIstDateString,
  getScheduledBookingRecord,
  releaseNotificationLock,
  saveScheduledBookingRecord,
} from "../../../../lib/booking-reminder-store";

export const runtime = "nodejs";

// Bounded in-memory set for fast duplicate delivery suppression within a warm instance
const MAX_PROCESSED_EVENTS = 500;
const processedEventIds = new Set<string>();

function rememberEvent(eventId: string): boolean {
  if (!eventId) return false;
  if (processedEventIds.has(eventId)) return true;
  if (processedEventIds.size >= MAX_PROCESSED_EVENTS) {
    const oldest = processedEventIds.values().next().value;
    if (oldest) processedEventIds.delete(oldest);
  }
  processedEventIds.add(eventId);
  return false;
}

function getBackendUrl(): string {
  const explicit = (process.env.DJANGO_BACKEND_URL || "").trim().replace(/\/+$/, "");
  if (explicit) return explicit;

  const agoraUpstream = (process.env.AGORA_TOKEN_UPSTREAM_URL || "").trim();
  if (agoraUpstream) {
    try {
      return new URL(agoraUpstream).origin;
    } catch {
      // Ignore invalid URL
    }
  }
  return "";
}

function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string,
  secret: string
): boolean {
  if (!signature || !secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(signature.trim(), "utf8");
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

interface RazorpayWebhookEntity {
  id?: string;
  order_id?: string;
  status?: string;
  amount?: number;
  currency?: string;
  email?: string;
  error_description?: string;
  receipt?: string;
  notes?: Record<string, unknown>;
}

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: { entity?: RazorpayWebhookEntity };
    order?: { entity?: RazorpayWebhookEntity };
  };
}

/** Health check endpoint so you can verify the route & secret configuration after deploy. */
export async function GET() {
  return Response.json({
    ok: true,
    endpoint: "razorpay-webhook",
    configured: Boolean((process.env.RAZORPAY_WEBHOOK_SECRET || "").trim()),
  });
}

export async function POST(request: NextRequest) {
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
  if (!webhookSecret) {
    console.error("[razorpay-webhook] RAZORPAY_WEBHOOK_SECRET is not configured");
    return Response.json(
      { error: "RAZORPAY_WEBHOOK_SECRET is not configured on this server" },
      { status: 500 }
    );
  }

  const signature = (request.headers.get("x-razorpay-signature") || "").trim();
  if (!signature) {
    return Response.json({ error: "Missing x-razorpay-signature header" }, { status: 400 });
  }

  const rawBody = await request.text();
  if (!verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret)) {
    console.warn("[razorpay-webhook] Rejected request with invalid signature");
    return Response.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let body: RazorpayWebhookPayload;
  try {
    body = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const event = String(body.event || "");
  const eventId = (request.headers.get("x-razorpay-event-id") || "").trim();
  if (eventId && rememberEvent(eventId)) {
    return Response.json({ ok: true, duplicate: true, event });
  }

  const payment = body.payload?.payment?.entity;
  const order = body.payload?.order?.entity;
  const paymentId = String(payment?.id || "");
  const orderId = String(order?.id || payment?.order_id || "");

  const mergedNotes: Record<string, unknown> = {
    ...(order?.notes && typeof order.notes === "object" ? order.notes : {}),
    ...(payment?.notes && typeof payment.notes === "object" ? payment.notes : {}),
  };
  const bookingUuid = String(mergedNotes.booking_uuid || "").trim();
  const bookingIdNote = String(mergedNotes.booking_id || "").trim();
  const receipt = String(order?.receipt || "").trim();

  if (event === "payment.captured" || event === "order.paid") {
    const isShopOrder = bookingIdNote.startsWith("ORDER_") || receipt.startsWith("booking_ORDER_");
    const isCallExtension = bookingIdNote.startsWith("EXT_") || receipt.startsWith("booking_EXT_");
    const isSlotOrderTag = bookingIdNote.startsWith("SL") || receipt.startsWith("booking_SL");
    let targetBookingId =
      bookingUuid || (!isShopOrder && !isCallExtension && !isSlotOrderTag ? bookingIdNote : "");

    let backendSync: string = "skipped";
    const backendUrl = getBackendUrl();

    // Post-payment booking safety net: if the booking wasn't pre-created before payment
    // (so unpaid/cancelled checkouts never lock a slot), look up or create it from order notes.
    const noteUserId = Number(mergedNotes.user_id);
    const noteSlotId = Number(mergedNotes.time_slot_id);
    const noteAstrologerId = Number(mergedNotes.astrologer_id);
    if (!targetBookingId && backendUrl && Number.isInteger(noteUserId) && noteUserId > 0 && Number.isInteger(noteSlotId) && noteSlotId > 0) {
      try {
        const findMatchingBooking = async (): Promise<string> => {
          const listRes = await fetch(
            `${backendUrl}/api/bookings/?user=${encodeURIComponent(String(noteUserId))}`,
            { headers: { "Content-Type": "application/json" }, cache: "no-store" }
          );
          if (!listRes.ok) return "";
          const listData = (await listRes.json().catch(() => null)) as
            | { results?: Array<Record<string, unknown>> }
            | Array<Record<string, unknown>>
            | null;
          const items = Array.isArray(listData)
            ? listData
            : Array.isArray(listData?.results)
              ? listData.results
              : [];
          const match = items.find(
            (b) =>
              Number(b?.user) === noteUserId &&
              Number(b?.time_slot) === noteSlotId &&
              String(b?.status || "").toLowerCase() !== "cancelled"
          );
          return match?.id ? String(match.id).trim() : "";
        };

        targetBookingId = await findMatchingBooking();
        if (!targetBookingId) {
          const createRes = await fetch(`${backendUrl}/api/bookings/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              user: noteUserId,
              astrologer: Number.isInteger(noteAstrologerId) && noteAstrologerId > 0 ? noteAstrologerId : 1,
              language: Number(mergedNotes.language_id) || 1,
              topic: Number(mergedNotes.topic_id) || 1,
              consultation_type: "book_call",
              time_slot: noteSlotId,
              duration_minutes: Number(mergedNotes.duration_minutes) || 20,
              amount: Number(mergedNotes.amount) || (typeof payment?.amount === "number" ? Math.round(payment.amount / 100) : 200),
              contact_phone: String(mergedNotes.contact_phone || ""),
              payment_id: paymentId,
              notes: String(mergedNotes.booking_notes || "Booked via Razorpay"),
            }),
          });
          if (createRes.ok) {
            const createdJson = (await createRes.json().catch(() => ({}))) as Record<string, unknown>;
            targetBookingId = String(
              createdJson.id || createdJson.booking_id || createdJson.uuid || ""
            ).trim();
          }
          if (!targetBookingId) {
            targetBookingId = await findMatchingBooking();
          }
        }
      } catch (ensureErr) {
        console.error("[razorpay-webhook] Post-payment booking ensure error:", ensureErr);
      }
    }

    if (targetBookingId && backendUrl) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4000);
        try {
          const confirmRes = await fetch(
            `${backendUrl}/api/bookings/${encodeURIComponent(targetBookingId)}/confirm_payment/`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                payment_id: paymentId,
                razorpay_order_id: orderId,
                razorpay_payment_id: paymentId,
                source: "razorpay_webhook",
              }),
              signal: controller.signal,
            }
          );
          backendSync = confirmRes.ok ? "confirmed" : `http_${confirmRes.status}`;
        } finally {
          clearTimeout(timeout);
        }
      } catch (err) {
        console.error("[razorpay-webhook] Django confirm_payment sync error:", err);
        backendSync = "error";
      }
    }

    // Ensure confirmation email goes out immediately on payment success even if the
    // customer closed the browser before Razorpay's frontend handler fired.
    // Uses the shared per-booking lock & confirmationEmailSentAt check to avoid duplicates.
    let emailStatus: string = "skipped";
    if (targetBookingId) {
      let lockToken = "";
      try {
        const lock = await acquireNotificationLock("confirmation", targetBookingId, 120);
        if (lock.acquired) {
          lockToken = lock.token;
          const existing = await getScheduledBookingRecord(targetBookingId);
          if (existing?.confirmationEmailSentAt) {
            emailStatus = "already-sent";
          } else {
            const bookingLookup = await fetchDjangoBookingDetails(targetBookingId);
            const djangoBooking = bookingLookup.booking;
            const resolvedContact = await resolveCustomerContact({
              bookingId: targetBookingId,
              userId: djangoBooking?.user ?? existing?.userId ?? null,
              existingEmail:
                existing?.customerEmail ||
                (typeof payment?.email === "string" ? payment.email.trim() : ""),
              existingContactPhone: existing?.customerPhone,
              prefetchedBooking: bookingLookup,
            });
            const bookingDate = String(
              djangoBooking?.time_slot_details?.date || existing?.bookingDate || ""
            ).trim();
            const customerName = String(
              [
                djangoBooking?.user_details?.first_name || "",
                djangoBooking?.user_details?.last_name || "",
              ]
                .join(" ")
                .trim() ||
                existing?.customerName ||
                "Customer"
            ).trim();

            if (resolvedContact.email && /^\d{4}-\d{2}-\d{2}$/.test(bookingDate)) {
              const todayIst = getIstDateString(0);
              const reminderDate = bookingDate > todayIst ? getDayBeforeDate(bookingDate) : null;
              const emailPayload: BookingNotificationPayload = {
                bookingId: targetBookingId,
                bookingReference: String(
                  djangoBooking?.booking_reference ||
                    existing?.bookingReference ||
                    bookingIdNote ||
                    targetBookingId
                ).trim(),
                userId: djangoBooking?.user ?? existing?.userId ?? null,
                customerName,
                customerEmail: resolvedContact.email,
                contactPhone: resolvedContact.contactPhone,
                customerPhone: resolvedContact.contactPhone,
                astrologerName: String(
                  djangoBooking?.astrologer_details?.name ||
                    existing?.astrologerName ||
                    "Astrologer"
                ).trim(),
                bookingDate,
                timeSlot: String(
                  djangoBooking?.time_slot_details?.time ||
                    djangoBooking?.time_slot_details?.start_time ||
                    existing?.timeSlot ||
                    ""
                ).trim(),
                durationMinutes: Number(
                  djangoBooking?.duration_minutes ?? existing?.durationMinutes ?? 0
                ),
                amount: Number(
                  djangoBooking?.amount ??
                    existing?.amount ??
                    (typeof payment?.amount === "number" ? Math.round(payment.amount / 100) : 0)
                ),
                language: String(
                  djangoBooking?.language_details?.name || existing?.language || ""
                ).trim(),
                topic: String(
                  djangoBooking?.topic_details?.name || existing?.topic || ""
                ).trim(),
                paymentId,
              };

              const emailResult = await sendBookingEmail("confirmation", emailPayload, reminderDate);
              emailStatus = emailResult.status;

              if (emailResult.status === "sent") {
                const nowIso = new Date().toISOString();
                await saveScheduledBookingRecord({
                  bookingId: emailPayload.bookingId,
                  bookingReference: emailPayload.bookingReference,
                  userId: emailPayload.userId,
                  customerName: emailPayload.customerName,
                  customerEmail: emailPayload.customerEmail || "",
                  customerPhone: emailPayload.customerPhone || "",
                  astrologerName: emailPayload.astrologerName,
                  bookingDate: emailPayload.bookingDate,
                  reminderDate,
                  timeSlot: emailPayload.timeSlot,
                  durationMinutes: emailPayload.durationMinutes || 0,
                  amount: emailPayload.amount || 0,
                  language: emailPayload.language || "",
                  topic: emailPayload.topic || "",
                  paymentId,
                  createdAt: existing?.createdAt || nowIso,
                  confirmationSentAt: existing?.confirmationSentAt || null,
                  confirmationEmailSentAt: nowIso,
                  confirmationWhatsAppSentAt: existing?.confirmationWhatsAppSentAt || null,
                  reminderSentAt: existing?.reminderSentAt || null,
                  reminderEmailSentAt: existing?.reminderEmailSentAt || null,
                  reminderWhatsAppSentAt: existing?.reminderWhatsAppSentAt || null,
                  status:
                    existing?.status === "sent" || existing?.status === "cancelled"
                      ? existing.status
                      : reminderDate
                        ? "scheduled"
                        : "not-applicable",
                  lastError: existing?.lastError || null,
                });
              }
            }
          }
        } else {
          emailStatus = "in-progress";
        }
      } catch (emailErr) {
        console.error("[razorpay-webhook] Confirmation email error:", emailErr);
        emailStatus = "error";
      } finally {
        if (lockToken) {
          await releaseNotificationLock("confirmation", targetBookingId, lockToken);
        }
      }
    }

    console.info("[razorpay-webhook] Verified paid event", {
      event,
      eventId,
      paymentId,
      orderId,
      targetBookingId: targetBookingId || null,
      isShopOrder,
      isCallExtension,
      backendSync,
      emailStatus,
    });

    return Response.json({
      ok: true,
      event,
      paymentId,
      orderId,
      backendSync,
      emailStatus,
    });
  }

  if (event === "payment.failed") {
    console.warn("[razorpay-webhook] Payment failed event", {
      eventId,
      paymentId,
      orderId,
      bookingId: bookingUuid || bookingIdNote || null,
      reason: payment?.error_description || "unknown",
    });
    return Response.json({ ok: true, event, paymentId, orderId });
  }

  return Response.json({ ok: true, ignored: true, event });
}
