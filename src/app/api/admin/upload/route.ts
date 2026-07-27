import { NextResponse } from "next/server";

export async function POST(request: Request) {
  return NextResponse.json({ message: "Product media uploaded directly inside Shopify Files / Products" });
}
