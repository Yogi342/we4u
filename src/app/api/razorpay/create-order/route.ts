import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    const { amount, currency } = await request.json() as { amount: number; currency: string };

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json({ error: "Razorpay server credentials missing" }, { status: 500 });
    }

    // Call Razorpay API to create an official order
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpCurrency = currency === "INR" ? "INR" : "USD";
    const amountInUnits = Math.round(amount * 100);

    const rzpResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Authorization": `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountInUnits,
        currency: rzpCurrency,
        receipt: `rcpt_${Date.now().toString(36)}`,
      }),
    });

    const orderData = await rzpResponse.json();

    if (!rzpResponse.ok || orderData.error) {
      console.error("Razorpay Order API Error:", orderData.error);
      return NextResponse.json({ error: orderData.error?.description || "Failed to create Razorpay order" }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      orderId: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
      keyId,
    });
  } catch (err) {
    console.error("Razorpay order creation endpoint error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
