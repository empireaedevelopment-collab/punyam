import Razorpay from "razorpay";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || '',
      key_secret: process.env.RAZORPAY_KEY_SECRET || '',
    });

    const { amount, bookingId, bookingUuid, notes: extraNotes, currency = "INR" } = await request.json();

    const notes: Record<string, string> = {
      booking_id: String(bookingId || ""),
    };
    if (bookingUuid) {
      notes.booking_uuid = String(bookingUuid);
    }
    if (extraNotes && typeof extraNotes === "object") {
      for (const [k, v] of Object.entries(extraNotes as Record<string, unknown>)) {
        if (v !== undefined && v !== null && Object.keys(notes).length < 15) {
          notes[k] = String(v).slice(0, 250);
        }
      }
    }

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100), // Razorpay needs paise (multiply by 100)
      currency,
      receipt: `booking_${String(bookingId || "").slice(0, 32)}`,
      notes,
    });

    return Response.json({ orderId: order.id, amount: order.amount, currency: order.currency });
  } catch (err: any) {
    console.error("Razorpay order creation failed:", err);
    return Response.json({ error: err.message || "Failed to create payment order" }, { status: 500 });
  }
}
