import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ message: "Analytics tracked live inside Shopify Analytics", analytics: {} });
}
