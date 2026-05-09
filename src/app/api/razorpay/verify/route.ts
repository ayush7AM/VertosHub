import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(request: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = await request.json();

    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    const supabase = getSupabase();

    // Get booking details
    const { data: booking } = await supabase
      .from("bookings")
      .select("*")
      .eq("id", bookingId)
      .single();

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const adminCommission = Math.round(booking.amount * 0.025);
    const guidePayout = booking.amount - adminCommission;

    // Create transaction record
    await supabase.from("transactions").insert({
      booking_id: bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      total: booking.amount,
      guide_payout: guidePayout,
      admin_commission: adminCommission,
      status: "captured",
    });

    // Update booking status
    await supabase
      .from("bookings")
      .update({ status: "paid", updated_at: new Date().toISOString() })
      .eq("id", bookingId);

    return NextResponse.json({ success: true, message: "Payment verified successfully" });
  } catch (error: any) {
    console.error("Payment verification failed:", error);
    return NextResponse.json({ error: error.message || "Verification failed" }, { status: 500 });
  }
}
