import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const mapIdToUuid = (id: string) => {
  if (id.includes("-")) return id;
  const num = id.replace("prod_", "");
  return `a0000000-0000-0000-0000-${num.padStart(12, "0")}`;
};

interface CartItemInput {
  productId: string;
  quantity: number;
  size?: string;
}

interface DBProductVerify {
  id: string;
  price: number;
}

export async function POST(request: Request) {
  try {
    const { userId, cartItems, promoApplied, promoCode, currency, paymentGateway, paymentId } = await request.json() as {
      userId: string;
      cartItems: CartItemInput[];
      promoApplied: boolean;
      promoCode: string;
      currency: string;
      paymentGateway?: string;
      paymentId?: string;
    };

    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      return NextResponse.json({ error: "Missing required cart items" }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json({ error: "Server configuration missing" }, { status: 500 });
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Fetch official product prices from database to prevent client-side manipulation
    const dbProductIds = cartItems.map((item) => mapIdToUuid(item.productId));
    const { data: dbProducts, error: dbError } = await supabaseAdmin
      .from("products")
      .select("id, price")
      .in("id", dbProductIds);

    if (dbError || !dbProducts || dbProducts.length === 0) {
      return NextResponse.json({ error: "Failed to verify product prices" }, { status: 500 });
    }

    // 2. Recalculate totals on the server
    let subtotalUSD = 0;
    for (const item of cartItems) {
      const dbUuid = mapIdToUuid(item.productId);
      const dbProduct = (dbProducts as DBProductVerify[]).find((p) => p.id === dbUuid);
      if (!dbProduct) {
        return NextResponse.json({ error: `Product not found: ${item.productId}` }, { status: 400 });
      }
      const priceUSD = Number(dbProduct.price);
      subtotalUSD += priceUSD * item.quantity;
    }

    const isINR = currency === "INR";
    const subtotal = subtotalUSD * (isINR ? 83 : 1);
    
    // Apply discount code (10% off subtotal if code is WE4U10)
    const isPromoValid = promoApplied && promoCode && promoCode.toUpperCase() === "WE4U10";
    const discountAmount = subtotal * (isPromoValid ? 0.10 : 0);
    
    // Shipping calculations
    const freeShippingThreshold = isINR ? 4000 : 50;
    const flatShippingRate = isINR ? 350 : 5.99;
    const shipping = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : flatShippingRate;
    
    // Total calculation in local currency
    const total = subtotal - discountAmount + shipping;

    // Convert back to USD for DB schema consistency
    const finalTotalUSD = total / (isINR ? 83 : 1);
    const finalDiscountUSD = discountAmount / (isINR ? 83 : 1);

    const gatewayName = paymentGateway || (isINR ? "razorpay" : "paypal");
    const txnId = paymentId || (gatewayName === "paypal" ? `PAYID-${Date.now().toString(36).toUpperCase()}` : `rzp_test_${Date.now().toString(36)}`);
    const formattedPaymentIntent = `${gatewayName}:${txnId}`;

    // 3. Insert order record
    const { data: orderData, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert({
        user_id: userId || null,
        total: finalTotalUSD,
        status: "processing",
        discount_amount: finalDiscountUSD,
        stripe_payment_intent_id: formattedPaymentIntent,
      })
      .select()
      .single();

    if (orderError) {
      return NextResponse.json({ error: orderError.message }, { status: 500 });
    }

    // 4. Insert order items
    const orderItemsData = cartItems.map((item) => {
      const dbUuid = mapIdToUuid(item.productId);
      const dbProduct = (dbProducts as DBProductVerify[]).find((p) => p.id === dbUuid);
      const priceUSD = Number(dbProduct!.price);
      return {
        order_id: orderData.id,
        product_id: item.productId,
        quantity: item.quantity,
        price: priceUSD,
      };
    });

    const { error: itemsError } = await supabaseAdmin
      .from("order_items")
      .insert(orderItemsData);

    if (itemsError) {
      // Rollback order if items fail
      await supabaseAdmin.from("orders").delete().eq("id", orderData.id);
      return NextResponse.json({ error: itemsError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, order: orderData });
  } catch (err) {
    console.error("Order creation API error:", err);
    const errorMessage = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
