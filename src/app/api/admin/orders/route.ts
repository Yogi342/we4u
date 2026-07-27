import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyAdmin } from "@/lib/admin";

export async function PUT(request: Request) {
  try {
    const admin = await verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orderId, status } = await request.json();

    if (!orderId || !status) {
      return NextResponse.json({ error: "Missing orderId or status" }, { status: 400 });
    }

    const allowedStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
    if (!allowedStatuses.includes(status.toLowerCase())) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: order, error: updateError } = await supabase
      .from("orders")
      .update({ status: status.toLowerCase(), updated_at: new Date().toISOString() })
      .eq("id", orderId)
      .select()
      .single();

    if (updateError) {
      console.error("Order status update DB error:", updateError);
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, order });
  } catch (err) {
    console.error("Order status update API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const admin = await verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch all orders with details and order items, and user profiles
    const [
      { data: orders, error: ordersError },
      { data: dbUsers, error: usersError }
    ] = await Promise.all([
      supabase
        .from("orders")
        .select(`
          *,
          order_items (
            id,
            product_id,
            quantity,
            price
          )
        `)
        .order("created_at", { ascending: false }),
      supabase
        .from("users")
        .select("id, email")
    ]);

    if (ordersError || usersError) {
      console.error("Orders list API error:", { ordersError, usersError });
      return NextResponse.json({ error: "Database error fetching orders" }, { status: 500 });
    }

    // Map emails in memory
    const userMap = new Map();
    dbUsers?.forEach((u) => userMap.set(u.id, u.email));

    const ordersWithUsers = (orders || []).map((o: any) => ({
      ...o,
      users: {
        email: userMap.get(o.user_id) || "guest@example.com"
      }
    }));

    return NextResponse.json({ orders: ordersWithUsers });
  } catch (err) {
    console.error("Orders list API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
