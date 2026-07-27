import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const orderId = `ORD-${Date.now()}`;
    return NextResponse.json({
      success: true,
      orderId,
      message: "Order placed successfully! Managed in Shopify Admin.",
      details: body,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
