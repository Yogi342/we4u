import { NextResponse } from "next/server";
import { fetchShopifyCollections } from "@/lib/shopify";

export async function GET() {
  try {
    const categories = await fetchShopifyCollections();
    return NextResponse.json({ categories });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
