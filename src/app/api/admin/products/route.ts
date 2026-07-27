import { NextResponse } from "next/server";
import { fetchShopifyProducts } from "@/lib/shopify";

export async function GET() {
  try {
    const products = await fetchShopifyProducts();
    return NextResponse.json({ products });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
