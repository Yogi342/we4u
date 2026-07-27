import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const { orderId, userId } = await request.json();

    if (!orderId || !userId) {
      return NextResponse.json({ error: "Missing orderId or userId" }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json({ error: "Database configuration missing on server" }, { status: 500 });
    }

    // Initialize admin Supabase client with Service Role Key (bypasses RLS safely on server)
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Fetch order details to authorize ownership and verify status
    const { data: order, error: fetchError } = await supabaseAdmin
      .from("orders")
      .select("user_id, status")
      .eq("id", orderId)
      .maybeSingle();

    if (fetchError || !order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.user_id !== userId) {
      return NextResponse.json({ error: "Unauthorized access to order" }, { status: 403 });
    }

    const statusLower = order.status.toLowerCase();
    if (statusLower !== "pending" && statusLower !== "processing") {
      return NextResponse.json({ error: "Only pending or processing orders can be cancelled" }, { status: 400 });
    }

    // 2. Perform order cancellation update
    const { error: updateError } = await supabaseAdmin
      .from("orders")
      .update({ status: "cancelled" })
      .eq("id", orderId);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Cancel API error:", err);
    const errorMessage = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
