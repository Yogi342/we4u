import { NextResponse } from "next/server";

export async function POST(request: Request) {
  return NextResponse.json({ message: "Admin roles managed inside Shopify Admin Staff" });
}
