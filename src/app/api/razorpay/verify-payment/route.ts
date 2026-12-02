import crypto from "crypto";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    if (!keySecret) {
      return Response.json(
        { error: "RAZORPAY_KEY_SECRET is not configured on this server" },
        { status: 500 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
    };

    const orderId = String(body.razorpay_order_id || "").trim();
    const paymentId = String(body.razorpay_payment_id || "").trim();
    const signature = String(body.razorpay_signature || "").trim();

    if (!orderId || !paymentId || !signature) {
      return Response.json(
        { error: "Missing razorpay_order_id, razorpay_payment_id, or razorpay_signature" },
        { status: 400 }
      );
    }

    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`, "utf8")
      .digest("hex");

    const expectedBuf = Buffer.from(expected, "utf8");
    const receivedBuf = Buffer.from(signature, "utf8");
    const valid =
      expectedBuf.length === receivedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, receivedBuf);

    if (!valid) {
      return Response.json({ verified: false, error: "Invalid payment signature" }, { status: 400 });
    }

    return Response.json({
      verified: true,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
    });
  } catch (err: unknown) {
    console.error("Razorpay payment verification error:", err);
    return Response.json(
      { error: err instanceof Error ? err.message : "Failed to verify payment" },
      { status: 500 }
    );
  }
}

