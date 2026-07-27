import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { orderId } = await request.json();
    return NextResponse.json({
      success: true,
      message: `Order ${orderId || ""} cancellation request logged. Managed inside Shopify Admin.`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
