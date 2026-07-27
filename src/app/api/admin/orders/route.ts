import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ message: "Manage orders natively inside Shopify Admin", orders: [] });
}
