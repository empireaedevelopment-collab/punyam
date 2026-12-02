"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { X, Calendar as CalendarIcon, Clock, CheckCircle2 } from "lucide-react";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  astrologerName: string;
  astrologerId?: number;
}

/**
 * Today's date in the user's own timezone.
 *
 * toISOString() is UTC, so for IST users between 00:00 and 05:30 it returns
 * yesterday - which defaulted the picker to a past date and let `min` accept it.
 */
function localToday(): string {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** The signed-in user's id, or null. Guards against the literal "undefined"
 *  string that localStorage ends up holding when login stores a missing id. */
function getUserId(): number | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("user_id");
  if (!raw || raw === "undefined" || raw === "null") return null;
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const CONSULTATION_PACKAGES = [
  { duration: 20, label: "20 mins Call", amount: 200 },
  { duration: 40, label: "40 mins Call", amount: 350 },
  { duration: 60, label: "60 mins Call", amount: 500 },
] as const;

export default function BookingModal({ isOpen, onClose, astrologerName, astrologerId = 1 }: BookingModalProps) {
  const [languageId, setLanguageId] = useState<number>(1);
  const [selectedDuration, setSelectedDuration] = useState<number>(20);
  const selectedPackage =
    CONSULTATION_PACKAGES.find((pkg) => pkg.duration === selectedDuration) ?? CONSULTATION_PACKAGES[0];
  const today = localToday();
  const [date, setDate] = useState<string>(today);
  const [timeOfDay, setTimeOfDay] = useState<"morning" | "afternoon" | "evening">("evening");
  const [timeSlotId, setTimeSlotId] = useState<number | string>("4:00 PM");

  // No email field: the booking model has no contact fields, and since login is
  // required the astrologer already gets the account's name and email via
  // user_details. The phone is validated and sent as Booking.contact_phone.
  const [formData, setFormData] = useState(() => ({
    // Prefilled from the signed-in account. The modal is only mounted in the
    // browser after Book Now is clicked, so localStorage is available here.
    name: typeof window !== "undefined" ? localStorage.getItem("user_name") || "" : "",
    countryCode: "+91",
    phone: "",
    topicId: "1",
    notes: ""
  }));
  const [formError, setFormError] = useState<string | null>(null);

  const [languages, setLanguages] = useState<any[]>([]);
  const [topics, setTopics] = useState<any[]>([]);
  const [timeSlotsData, setTimeSlotsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const fetchOptions = async () => {
    setLoading(true);
    const userId = getUserId();
    const userBookingsPromise = userId 
      ? fetch(`/api/backend/bookings/?user=${userId}&date=${date}`).then(res => res.ok ? res.json() : { results: [] }).catch(() => ({ results: [] }))
      : Promise.resolve({ results: [] });

    try {
      const [langs, tops, slotsResp, userBookingsResp] = await Promise.all([
        fetch("/api/backend/languages/").then(res => res.ok ? res.json() : []).catch(() => []),
        fetch("/api/backend/consultation-topics/").then(res => res.ok ? res.json() : []).catch(() => []),
        fetch(`/api/backend/time-slots/?astrologer=${astrologerId}&date=${date}`).then(res => res.ok ? res.json() : { results: [] }).catch(() => ({ results: [] })),
        userBookingsPromise
      ]);

      setLanguages(Array.isArray(langs) ? langs : []);
      setTopics(Array.isArray(tops) ? tops : []);
      
      // Get IDs of active time slots the user has already booked (ignore cancelled/failed attempts)
      const userBookings = userBookingsResp?.results || (Array.isArray(userBookingsResp) ? userBookingsResp : []);
      const inactiveStatuses = new Set(["cancelled", "canceled", "failed", "expired"]);
      const userBookedSlotIds = new Set(
        userBookings
          .filter((b: any) => !inactiveStatuses.has(String(b?.status || "").toLowerCase()))
          .map((b: any) => b.time_slot)
      );

      // Only keep available (not booked) slots, and filter out those the user already booked
      const allSlots = slotsResp?.results || (Array.isArray(slotsResp) ? slotsResp : []);
      const availableSlots = allSlots.filter((s: any) => !s.is_booked && !userBookedSlotIds.has(s.id));
      setTimeSlotsData(availableSlots);
      
      // Auto-select first available slot if current is invalid
      setTimeSlotId(prev => {
        if (availableSlots.find((s: any) => s.id === prev)) return prev;
        if (availableSlots.length > 0) {
          setTimeOfDay(availableSlots[0].period || 'morning');
          return availableSlots[0].id;
        }
        return "";
      });
    } catch (err) {
      console.error("Failed to load options", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchOptions();
    } else {
      // Reset success state so re-opening the modal starts fresh
      setBookingSuccess(false);
      setFormError(null);
    }
    // astrologerId matters: the slots URL is per astrologer.
  }, [isOpen, date, astrologerId]);

  if (!isOpen) return null;

  const defaultLanguages = [
    { id: 1, name: "Hindi" },
    { id: 2, name: "English" },
    { id: 3, name: "Tamil" },
    { id: 4, name: "Telugu" }
  ];
  const displayLanguages = languages.length > 0 ? languages : defaultLanguages;

  const defaultTopics = [
    { id: 1, name: "Career & Business" },
    { id: 2, name: "Marriage & Relationships" },
    { id: 3, name: "Health & Wellness" },
    { id: 4, name: "Wealth & Property" },
    { id: 5, name: "Education" },
    { id: 6, name: "Other" }
  ];
  const displayTopics = topics.length > 0 ? topics : defaultTopics;

  // Group available slots by period
  const displayTimeSlots: Record<string, any[]> = {
    morning: timeSlotsData.filter((s: any) => s.period === 'morning'),
    afternoon: timeSlotsData.filter((s: any) => s.period === 'afternoon'),
    evening: timeSlotsData.filter((s: any) => s.period === 'evening')
  };
  const hasNoSlots = timeSlotsData.length === 0;

  const slotLabel = (slot: any) => slot?.time?.slice(0, 5) || slot?.start_time?.slice(0, 5) || "";
  const selectedSlotLabel = slotLabel(timeSlotsData.find((s: any) => s.id === timeSlotId));

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBooking = async () => {
    setFormError(null);

    // Never attribute a booking to a fallback account - that used to file it
    // against user 2, a real person's account.
    const userId = getUserId();
    if (userId === null) {
      setFormError("Please sign in before booking so your consultation is linked to your account.");
      return;
    }

    const name = formData.name.trim();
    if (name.length < 2) {
      setFormError("Please enter your full name.");
      return;
    }

    // Build international E.164 WhatsApp contact_phone dynamically without hardcoding any country code
    const rawPhoneInput = formData.phone.trim();
    const rawCodeInput = formData.countryCode.trim();
    let contactPhone = "";
    if (rawPhoneInput.startsWith("+")) {
      const fullDigits = rawPhoneInput.replace(/\D/g, "");
      if (!/^[1-9]\d{7,14}$/.test(fullDigits)) {
        setFormError("Please enter a valid WhatsApp number with country calling code (e.g. +<code and number>).");
        return;
      }
      contactPhone = `+${fullDigits}`;
    } else {
      const codeDigits = rawCodeInput.replace(/\D/g, "");
      const localDigits = rawPhoneInput.replace(/\D/g, "");
      if (!/^[1-9]\d{0,3}$/.test(codeDigits)) {
        setFormError("Please enter a valid country calling code (e.g. +91, +971, +44, +1).");
        return;
      }
      const combinedDigits = `${codeDigits}${localDigits}`;
      if (localDigits.length < 6 || !/^[1-9]\d{7,14}$/.test(combinedDigits)) {
        setFormError("Please enter a valid WhatsApp mobile number.");
        return;
      }
      contactPhone = `+${combinedDigits}`;
    }

    // Every consultation is a scheduled call, so a time slot is required.
    const slotId = Number(timeSlotId);
    const hasValidSlot = Number.isInteger(slotId) && slotId > 0;
    if (!hasValidSlot) {
      setFormError("Please select a time slot for your scheduled call.");
      return;
    }

    const razorpayKeyId = (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "").trim();
    if (!razorpayKeyId || razorpayKeyId === "rzp_test_xxxxxxxxxxxx") {
      setFormError(
        "Payment gateway is not configured on this deployment (missing NEXT_PUBLIC_RAZORPAY_KEY_ID in Vercel environment variables)."
      );
      return;
    }

    setBookingLoading(true);
    try {
      const noteParts = [`Booking by ${name}`];
      if (formData.notes.trim()) noteParts.push(formData.notes.trim());
      const combinedNotes = noteParts.join(" | ");
      const bookingAmount = selectedPackage.amount;

      const accessToken =
        typeof window !== "undefined" ? localStorage.getItem("token") || "" : "";
      const authHeaders: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (accessToken) {
        authHeaders["Authorization"] = `Bearer ${accessToken}`;
      }

      // Step 1: Verify the astrologer and selected time slot are still available BEFORE opening payment
      // (DO NOT create a booking in Django yet — unpaid/cancelled attempts must never lock the slot).
      try {
        const [astroCheckRes, liveSlotsRes] = await Promise.all([
          fetch(`/api/backend/astrologers/${astrologerId}/`, {
            headers: authHeaders,
            cache: "no-store",
          }),
          fetch(`/api/backend/time-slots/?astrologer=${astrologerId}&date=${date}`, {
            headers: authHeaders,
            cache: "no-store",
          }),
        ]);
        if (astroCheckRes.ok) {
          const astroCheckData = await astroCheckRes.json().catch(() => null);
          if (
            astroCheckData &&
            (astroCheckData.is_available === false ||
              astroCheckData.is_available === 0 ||
              String(astroCheckData.is_available).toLowerCase() === "false" ||
              astroCheckData.is_active === false)
          ) {
            setFormError(
              "This astrologer is currently unavailable for booking. Please select another astrologer."
            );
            setBookingLoading(false);
            return;
          }
        }
        if (liveSlotsRes.ok) {
          const liveSlotsJson = await liveSlotsRes.json();
          const liveSlotsList =
            liveSlotsJson?.results || (Array.isArray(liveSlotsJson) ? liveSlotsJson : []);
          const matchingSlot = liveSlotsList.find((s: any) => Number(s?.id) === slotId);
          if (!matchingSlot || matchingSlot.is_booked) {
            setFormError(
              "This time slot has just been booked by someone else. Please choose a different slot."
            );
            fetchOptions();
            setBookingLoading(false);
            return;
          }
        }
      } catch {
        // Proceed if slot pre-check endpoint had a transient network hiccup; Django enforces uniqueness on save
      }

      // Step 2: Load Razorpay & create payment order WITHOUT reserving/locking the slot in Django
      const loadRazorpayScript = (): Promise<boolean> => {
        return new Promise((resolve) => {
          if ((window as any).Razorpay) { resolve(true); return; }
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);
          document.body.appendChild(script);
        });
      };

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setFormError("Failed to load Razorpay. Please check your internet connection.");
        setBookingLoading(false);
        return;
      }

      const storedUserEmail =
        typeof window !== "undefined"
          ? (localStorage.getItem("user_email") || "").trim()
          : "";
      const orderRefTag = `SL${slotId}U${userId}_${Date.now().toString(36)}`.slice(0, 32);

      const orderRes = await fetch("/api/razorpay/create-order/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: bookingAmount,
          bookingId: orderRefTag,
          notes: {
            user_id: userId,
            astrologer_id: astrologerId,
            language_id: languageId,
            topic_id: Number(formData.topicId),
            time_slot_id: slotId,
            duration_minutes: selectedPackage.duration,
            amount: bookingAmount,
            contact_phone: contactPhone,
            customer_name: name,
            customer_email: storedUserEmail,
            booking_notes: combinedNotes,
          },
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        const rawErr = String(orderData.error || "");
        if (/key_id|oauthToken/i.test(rawErr)) {
          setFormError(
            "Payment gateway is not configured on this deployment (missing RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET in Vercel environment variables)."
          );
        } else {
          setFormError(rawErr || "Failed to initiate payment");
        }
        setBookingLoading(false);
        return;
      }

      const options = {
        key: razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Punyam Astrology",
        description: `Consultation with ${astrologerName}`,
        order_id: orderData.orderId,
        prefill: {
          name: name,
          email: storedUserEmail || undefined,
          contact: contactPhone,
        },
        theme: { color: "#c19b63" },
        handler: async (response: any) => {
          const rzpOrderId = String(response?.razorpay_order_id || "");
          const rzpPaymentId = String(response?.razorpay_payment_id || "");
          const rzpSignature = String(response?.razorpay_signature || "");

          // Step 3: Cryptographically verify Razorpay signature on our server BEFORE creating the booking
          try {
            const sigRes = await fetch("/api/razorpay/verify-payment/", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: rzpOrderId,
                razorpay_payment_id: rzpPaymentId,
                razorpay_signature: rzpSignature,
              }),
            });
            const sigData = await sigRes.json().catch(() => ({}));
            if (!sigRes.ok || !sigData?.verified) {
              setFormError(
                sigData?.error ||
                  "Payment signature verification failed. Please contact support with your payment ID."
              );
              setBookingLoading(false);
              return;
            }
          } catch (sigErr) {
            console.error("Razorpay signature check failed:", sigErr);
            setFormError("Unable to verify payment signature right now. Please contact support with your payment ID.");
            setBookingLoading(false);
            return;
          }

          // Step 4: Payment succeeded & verified -> NOW create the booking in Django (locks the time slot)
          const bookingPayload: Record<string, unknown> = {
            user: userId,
            astrologer: astrologerId,
            language: languageId,
            topic: Number(formData.topicId),
            consultation_type: "book_call",
            time_slot: slotId,
            duration_minutes: selectedPackage.duration,
            amount: bookingAmount,
            contact_phone: contactPhone,
            payment_id: rzpPaymentId,
            notes: combinedNotes,
          };

          let createdBookingRecord: Record<string, unknown> | null = null;
          let createdBookingId = "";
          let bookingData: any = null;

          const bookingRes = await fetch("/api/backend/bookings/", {
            method: "POST",
            headers: authHeaders,
            body: JSON.stringify(bookingPayload),
          });
          bookingData = await bookingRes.json().catch(() => ({}));

          if (bookingRes.ok) {
            createdBookingRecord =
              bookingData && typeof bookingData === "object"
                ? (bookingData as Record<string, unknown>)
                : null;
            createdBookingId = String(
              bookingData?.id || bookingData?.booking_id || bookingData?.uuid || ""
            ).trim();
          }

          // Resolve booking UUID from GET /api/backend/bookings/?user={userId} if POST omitted `id`
          // or if the webhook already created the booking milliseconds earlier.
          if (!createdBookingId) {
            try {
              const lookupRes = await fetch(
                `/api/backend/bookings/?user=${encodeURIComponent(String(userId))}`,
                { headers: authHeaders }
              );
              if (lookupRes.ok) {
                const lookupData = (await lookupRes.json()) as {
                  results?: Array<Record<string, unknown>>;
                } | Array<Record<string, unknown>>;
                const userBookingsList = Array.isArray(lookupData)
                  ? lookupData
                  : Array.isArray(lookupData?.results)
                    ? lookupData.results
                    : [];
                const matchedBooking =
                  userBookingsList.find(
                    (b) =>
                      Number(b?.user) === userId &&
                      Number(b?.time_slot) === slotId &&
                      Number(b?.astrologer) === astrologerId
                  ) ||
                  userBookingsList.find(
                    (b) =>
                      Number(b?.user) === userId &&
                      Number(b?.time_slot) === slotId
                  );
                if (matchedBooking?.id) {
                  createdBookingId = String(matchedBooking.id).trim();
                  createdBookingRecord = matchedBooking;
                }
              }
            } catch (lookupErr) {
              console.error("Failed to look up created booking ID:", lookupErr);
            }
          }

          if (!createdBookingId) {
            let errorMsg = `Payment received (ID: ${rzpPaymentId}), but the time slot could not be booked. Please contact support with this payment ID for an instant reschedule or refund.`;
            if (bookingData?.time_slot || bookingData?.non_field_errors) {
              fetchOptions();
            } else if (bookingData?.detail) {
              errorMsg = `${bookingData.detail} (Payment ID: ${rzpPaymentId})`;
            }
            setFormError(errorMsg);
            setBookingLoading(false);
            return;
          }

          // Step 5: Mark the newly created Django booking as confirmed/paid
          let verifiedBooking: Record<string, any> | null = null;
          try {
            let verifyRes = await fetch(
              `/api/backend/bookings/${encodeURIComponent(createdBookingId)}/verify-payment/`,
              {
                method: "POST",
                headers: { ...authHeaders },
                body: JSON.stringify({
                  razorpay_order_id: rzpOrderId,
                  razorpay_payment_id: rzpPaymentId,
                  razorpay_signature: rzpSignature,
                }),
              }
            );
            if (!verifyRes.ok) {
              verifyRes = await fetch(
                `/api/backend/bookings/${encodeURIComponent(createdBookingId)}/confirm_payment/`,
                {
                  method: "POST",
                  headers: { ...authHeaders },
                  body: JSON.stringify({
                    payment_id: rzpPaymentId,
                    razorpay_order_id: rzpOrderId,
                    razorpay_payment_id: rzpPaymentId,
                    razorpay_signature: rzpSignature,
                  }),
                }
              );
            }
            if (verifyRes.ok) {
              verifiedBooking = await verifyRes.json().catch(() => null);
            }
          } catch (verifyErr) {
            console.error("Django confirm_payment sync warning:", verifyErr);
          }

          // Step 6: Send confirmation notifications (Email + WhatsApp)
          try {
            let latestBooking: Record<string, any> | null =
              verifiedBooking || (createdBookingRecord as Record<string, any> | null);
            if (!latestBooking?.user_details?.email || !latestBooking?.time_slot_details?.date) {
              try {
                const detailRes = await fetch(
                  `/api/backend/bookings/${encodeURIComponent(createdBookingId)}/`,
                  { headers: authHeaders }
                );
                if (detailRes.ok) {
                  latestBooking = await detailRes.json();
                }
              } catch {
                // Fall back to verifiedBooking / createdBookingRecord
              }
            }

            const selectedLang =
              latestBooking?.language_details?.name ||
              displayLanguages.find((l) => l.id === languageId)?.name ||
              "";
            const selectedTopicObj = displayTopics.find(
              (t: any) => String(t.id) === String(formData.topicId)
            );
            const selectedTopic =
              latestBooking?.topic_details?.name ||
              selectedTopicObj?.name ||
              selectedTopicObj?.title ||
              selectedTopicObj?.topic ||
              "";
            const createdBookingRef =
              typeof createdBookingRecord?.booking_reference === "string"
                ? createdBookingRecord.booking_reference.trim()
                : "";
            const bookingReference = String(
              latestBooking?.booking_reference ||
                verifiedBooking?.booking_reference ||
                createdBookingRef ||
                bookingData?.booking_reference ||
                createdBookingId
            );
            const customerEmail =
              latestBooking?.user_details?.email ||
              verifiedBooking?.user_details?.email ||
              (createdBookingRecord?.user_details as { email?: string } | undefined)?.email ||
              bookingData?.user_details?.email ||
              storedUserEmail ||
              "";
            const resolvedContactPhone =
              typeof latestBooking?.contact_phone === "string" && latestBooking.contact_phone.trim()
                ? latestBooking.contact_phone.trim()
                : typeof verifiedBooking?.contact_phone === "string" && verifiedBooking.contact_phone.trim()
                  ? verifiedBooking.contact_phone.trim()
                  : typeof createdBookingRecord?.contact_phone === "string" && createdBookingRecord.contact_phone.trim()
                    ? createdBookingRecord.contact_phone.trim()
                    : contactPhone;

            await fetch("/api/bookings/notify/", {
              method: "POST",
              headers: authHeaders,
              body: JSON.stringify({
                bookingId: createdBookingId,
                bookingReference,
                userId,
                customerName: name,
                contactPhone: resolvedContactPhone,
                customerPhone: resolvedContactPhone,
                customerEmail,
                astrologerName:
                  latestBooking?.astrologer_details?.name || astrologerName,
                bookingDate:
                  latestBooking?.time_slot_details?.date || date,
                timeSlot:
                  latestBooking?.time_slot_details?.time ||
                  latestBooking?.time_slot_details?.start_time ||
                  selectedSlotLabel ||
                  "",
                durationMinutes: Number(
                  latestBooking?.duration_minutes ??
                    bookingData?.duration_minutes ??
                    selectedPackage.duration
                ),
                amount: Number(
                  latestBooking?.amount ??
                    verifiedBooking?.amount ??
                    bookingAmount
                ),
                language: selectedLang,
                topic: selectedTopic,
                paymentId:
                  latestBooking?.payment_id ||
                  verifiedBooking?.payment_id ||
                  rzpPaymentId,
              }),
            });
          } catch (notifyErr) {
            console.error("Failed to send booking notifications:", notifyErr);
          }

          setBookingLoading(false);
          setBookingSuccess(true);
        },
        modal: {
          // User closed/pressed Back in Razorpay without paying: NO booking was created, slot stays free!
          ondismiss: () => {
            setBookingLoading(false);
          },
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on("payment.failed", (response: any) => {
        setFormError(`Payment failed: ${response.error.description}`);
        setBookingLoading(false);
      });
      rzp.open();

    } catch (err: any) {
      setFormError(err.message || "An unexpected error occurred. Please try again.");
      setBookingLoading(false);
    }
  };


  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.6)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
      padding: "20px"
    }} onClick={onClose}>
      
      <div style={{
        backgroundColor: "#fff",
        width: "100%",
        maxWidth: "950px",
        borderRadius: "16px",
        boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
        maxHeight: "90vh",
        overflowY: "auto",
        position: "relative",
        display: "flex",
        flexDirection: "column"
      }} onClick={e => e.stopPropagation()}>
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            background: "#f1f1f1",
            border: "none",
            borderRadius: "50%",
            width: "36px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            zIndex: 10
          }}
        >
          <X size={20} color="#333" />
        </button>

        {bookingSuccess ? (
          <div style={{ padding: '60px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', minHeight: '400px', flex: 1 }}>
            <CheckCircle2 size={80} color="#8ba145" style={{ marginBottom: '24px' }} />
            <h2 style={{ fontSize: '28px', fontFamily: 'var(--font-playfair)', fontWeight: 700, color: '#222', marginBottom: '16px' }}>Booking Successful!</h2>
            <p style={{ color: '#666', fontSize: '15px', marginBottom: '32px', maxWidth: '420px', lineHeight: 1.65 }}>
              Your consultation is booked{selectedSlotLabel ? ` for ${date} at ${selectedSlotLabel}` : ""}. Join it from your dashboard, starting 5 minutes before the scheduled time. Our team will contact you with the payment and confirmation details.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <Link
                href="/dashboard"
                onClick={() => {
                  setBookingSuccess(false);
                  onClose();
                }}
                style={{
                  padding: "12px 24px",
                  backgroundColor: "#f5f5f5",
                  color: "#222",
                  borderRadius: "10px",
                  fontSize: "14px",
                  fontWeight: 600,
                  border: "1px solid #d4d4d4",
                  cursor: "pointer",
                  textDecoration: "none",
                  transition: "background-color 0.2s"
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#eaeaea"}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#f5f5f5"}
              >
                View in Dashboard
              </Link>
              <button
                type="button"
                onClick={() => {
                  setBookingSuccess(false);
                  onClose();
                }}
                style={{
                  padding: "12px 22px",
                  backgroundColor: "#f3f4f6",
                  color: "#555",
                  borderRadius: "10px",
                  fontSize: "14px",
                  fontWeight: 500,
                  border: "none",
                  cursor: "pointer",
                  transition: "background-color 0.2s"
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#e5e7eb"}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#f3f4f6"}
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", flex: 1 }}>
          
          {/* LEFT SIDE: Slots and Calendar */}
          <div style={{ 
            flex: "1 1 500px", minWidth: 0, 
            padding: "clamp(20px, 5vw, 40px)", 
            borderRight: "1px solid #eee",
            backgroundColor: "#fafafa" 
          }}>
            <h2 style={{ fontSize: "24px", marginBottom: "8px", color: "#222" }}>Book Consultation</h2>
            <p style={{ color: "#666", marginBottom: "30px", fontSize: "15px" }}>with {astrologerName}</p>

            {/* Language Selection */}
            <div style={{ marginBottom: "30px" }}>
              <p style={{ fontWeight: 600, color: "#333", marginBottom: "12px", fontSize: "15px" }}>Choose language</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", paddingBottom: "5px" }}>
                {displayLanguages.map(lang => (
                  <button
                    key={lang.id}
                    onClick={() => setLanguageId(lang.id)}
                    style={{
                      padding: "10px 20px",
                      borderRadius: "8px",
                      border: languageId === lang.id ? "1px solid #8ba145" : "1px solid #ddd",
                      backgroundColor: languageId === lang.id ? "#e9f2c6" : "#fff",
                      fontWeight: languageId === lang.id ? 600 : 500,
                      color: "#333",
                      minWidth: "80px",
                      whiteSpace: "nowrap",
                      transition: "all 0.2s"
                    }}
                  >
                    {lang.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Package Selection */}
            <div style={{ marginBottom: "30px" }}>
              <p style={{ fontWeight: 600, color: "#333", marginBottom: "12px", fontSize: "15px" }}>Select Package</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", paddingBottom: "5px" }}>
                {CONSULTATION_PACKAGES.map(pkg => (
                  <button
                    key={pkg.duration}
                    type="button"
                    onClick={() => setSelectedDuration(pkg.duration)}
                    style={{
                      padding: "10px 20px",
                      borderRadius: "8px",
                      border: selectedDuration === pkg.duration ? "1px solid #8ba145" : "1px solid #ddd",
                      backgroundColor: selectedDuration === pkg.duration ? "#e9f2c6" : "#fff",
                      fontWeight: selectedDuration === pkg.duration ? 600 : 500,
                      color: "#333",
                      whiteSpace: "nowrap",
                      cursor: "pointer",
                      transition: "all 0.2s"
                    }}
                  >
                    {pkg.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Date Selection */}
            <div style={{ marginBottom: "30px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                <CalendarIcon size={18} color="#555" />
                <p style={{ fontWeight: 600, color: "#333", fontSize: "15px", margin: 0 }}>Choose date</p>
              </div>
              <input 
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={today}
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  borderRadius: "12px",
                  border: "2px solid #ddd",
                  backgroundColor: "#fff",
                  fontSize: "16px",
                  color: "#333",
                  outline: "none",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  transition: "border-color 0.2s"
                }}
                onFocus={(e) => e.target.style.borderColor = "#8ba145"}
                onBlur={(e) => e.target.style.borderColor = "#ddd"}
              />
            </div>

            {/* Time Slot Selection */}
            <div style={{ marginBottom: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
                <Clock size={18} color="#555" />
                <p style={{ fontWeight: 600, color: "#333", fontSize: "15px", margin: 0 }}>Choose time slot</p>
              </div>

              {loading ? (
                <p style={{ color: '#888', fontSize: '14px', textAlign: 'center', padding: '20px' }}>Loading available slots...</p>
              ) : hasNoSlots ? (
                <div style={{ textAlign: 'center', padding: '24px 16px', backgroundColor: '#fff8e1', borderRadius: '12px', border: '1px solid #ffe082' }}>
                  <p style={{ fontSize: '14px', color: '#b45309', fontWeight: 600, marginBottom: '6px' }}>No available slots</p>
                  <p style={{ fontSize: '13px', color: '#92400e' }}>There are currently no available time slots for this astrologer. Please check back later.</p>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", borderBottom: "1px solid #ddd", marginBottom: "20px" }}>
                    {["morning", "afternoon", "evening"].filter(period => displayTimeSlots[period]?.length > 0).map(period => (
                      <button
                        key={period}
                        onClick={() => setTimeOfDay(period as any)}
                        style={{
                          flex: 1,
                          padding: "12px 0",
                          fontSize: "13px",
                          fontWeight: 600,
                          color: timeOfDay === period ? "#8ba145" : "#777",
                          borderBottom: timeOfDay === period ? "2px solid #8ba145" : "2px solid transparent",
                          transition: "all 0.2s"
                        }}
                      >
                        {period.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 100px), 1fr))", gap: "12px" }}>
                    {(displayTimeSlots[timeOfDay] || []).map((slot: any) => (
                      <button
                        key={slot.id}
                        onClick={() => setTimeSlotId(slot.id)}
                        style={{
                          padding: "12px 0",
                          borderRadius: "8px",
                          border: timeSlotId === slot.id ? "1px solid #8ba145" : "1px solid #ddd",
                          backgroundColor: timeSlotId === slot.id ? "#e9f2c6" : "#fff",
                          fontWeight: timeSlotId === slot.id ? 600 : 500,
                          color: timeSlotId === slot.id ? "#222" : "#555",
                          fontSize: "14px",
                          transition: "all 0.2s"
                        }}
                      >
                        {slot.time?.slice(0, 5) || slot.start_time?.slice(0, 5)}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* RIGHT SIDE: Fill Details */}
          <div style={{ 
            flex: "1 1 350px", minWidth: 0, 
            padding: "clamp(20px, 5vw, 40px)", 
            backgroundColor: "#fff",
            display: "flex",
            flexDirection: "column"
          }}>
            <h3 style={{ fontSize: "20px", marginBottom: "24px", color: "#222", fontWeight: 600 }}>Your Details</h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "20px", flex: 1 }}>
              
              <div>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#444", marginBottom: "8px" }}>Full Name</label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your name"
                  style={{
                    width: "100%",
                    padding: "14px 16px",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                    fontSize: "15px",
                    backgroundColor: "#fcfcfc"
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#444", marginBottom: "8px" }}>Phone Number</label>
                <div style={{ display: "flex" }}>
                  <input
                    type="tel"
                    name="countryCode"
                    value={formData.countryCode}
                    onChange={handleInputChange}
                    placeholder="+91"
                    aria-label="Country calling code"
                    style={{
                      width: "64px",
                      padding: "14px 8px",
                      backgroundColor: "#f5f5f5",
                      border: "1px solid #ccc",
                      borderRight: "none",
                      borderRadius: "8px 0 0 8px",
                      color: "#555",
                      fontSize: "15px",
                      textAlign: "center"
                    }}
                  />
                  <input 
                    type="tel" 
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Enter phone number"
                    style={{
                      flex: 1,
                      padding: "14px 16px",
                      borderRadius: "0 8px 8px 0",
                      border: "1px solid #ccc",
                      fontSize: "15px",
                      backgroundColor: "#fcfcfc"
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#444", marginBottom: "8px" }}>Topic of Concern</label>
                <select 
                  name="topicId"
                  value={formData.topicId}
                  onChange={handleInputChange}
                  style={{
                    width: "100%",
                    padding: "14px 16px",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                    fontSize: "15px",
                    backgroundColor: "#fcfcfc",
                    appearance: "none",
                    backgroundImage: "url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23333%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')",
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 16px top 50%",
                    backgroundSize: "12px auto"
                  }}
                >
                  {displayTopics.map((t: any) => (
                    <option key={t.id} value={t.id}>{t.name || t.title || t.topic}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 500, color: "#444", marginBottom: "8px" }}>Notes</label>
                <textarea 
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Additional information..."
                  rows={2}
                  style={{
                    width: "100%",
                    padding: "14px 16px",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                    fontSize: "15px",
                    backgroundColor: "#fcfcfc",
                    resize: "vertical"
                  }}
                />
              </div>

              {/* Summary Card */}
              <div style={{
                marginTop: "auto",
                backgroundColor: "#f9f9f9",
                borderRadius: "12px",
                padding: "16px",
                border: "1px solid #eaeaea"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span style={{ color: "#666", fontSize: "14px" }}>Date & Time</span>
                  {/* Show the slot's actual time. timeSlotId is a database id,
                      so rendering it read as e.g. "2026-09-10, 47". */}
                  <span style={{ fontWeight: 600, color: "#333", fontSize: "14px" }}>
                    {selectedSlotLabel ? `${date}, ${selectedSlotLabel}` : date}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span style={{ color: "#666", fontSize: "14px" }}>Duration</span>
                  <span style={{ fontWeight: 600, color: "#333", fontSize: "14px" }}>{selectedPackage.duration} mins</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "12px", borderTop: "1px dashed #ccc", marginTop: "4px" }}>
                  <span style={{ color: "#333", fontWeight: 600, fontSize: "16px" }}>Total Amount</span>
                  <span style={{ fontWeight: 700, color: "#8ba145", fontSize: "18px" }}>₹{selectedPackage.amount}</span>
                </div>
              </div>

              {formError && (
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b42318", borderRadius: "10px", padding: "12px 14px", fontSize: "13px", lineHeight: 1.5 }}>
                  {formError}
                </div>
              )}

              {/* Confirm Button */}
              <button
                onClick={handleBooking}
                disabled={bookingLoading || loading}
                style={{
                  width: "100%",
                  padding: "16px",
                  backgroundColor: "#222",
                  color: "#fff",
                  borderRadius: "12px",
                  fontSize: "16px",
                  fontWeight: 600,
                  border: "none",
                  cursor: bookingLoading ? "not-allowed" : "pointer",
                  marginTop: "10px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  transition: "background-color 0.2s",
                  opacity: bookingLoading ? 0.7 : 1
                }}
                onMouseOver={(e) => !bookingLoading && (e.currentTarget.style.backgroundColor = "#000")}
                onMouseOut={(e) => !bookingLoading && (e.currentTarget.style.backgroundColor = "#222")}
              >
                {bookingLoading ? "Processing..." : "Confirm Booking"}
              </button>
            </div>
          </div>
          
          </div>
        )}
      </div>
    </div>
  );
}
