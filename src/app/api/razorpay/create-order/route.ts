import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(request: NextRequest) {
  try {
    const { amount, bookingId, guideId } = await request.json();

    if (!amount || !bookingId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const amountInPaise = amount * 100; // Razorpay uses paise
    const adminCommission = Math.round(amountInPaise * 0.025);
    const guidePayout = amountInPaise - adminCommission;

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `booking_${bookingId}`,
      notes: {
        booking_id: bookingId,
        guide_id: guideId,
        admin_commission: adminCommission.toString(),
        guide_payout: guidePayout.toString(),
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: amountInPaise,
      currency: "INR",
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (error: any) {
    console.error("Razorpay order creation failed:", error);
    return NextResponse.json({ error: error.message || "Failed to create order" }, { status: 500 });
  }
}
