import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyAdmin } from "@/lib/admin";

export async function GET(request: Request) {
  try {
    const admin = await verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch all orders and user profiles
    const [
      { data: orders, error: ordersError },
      { data: dbUsers, error: usersError }
    ] = await Promise.all([
      supabase
        .from("orders")
        .select("id, user_id, status, total, discount_amount, stripe_payment_intent_id, created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("users")
        .select("id, email")
    ]);

    if (ordersError || usersError) {
      console.error("Payments API error:", { ordersError, usersError });
      return NextResponse.json({ error: "Database error fetching transactions" }, { status: 500 });
    }

    const userMap = new Map();
    dbUsers?.forEach((u) => userMap.set(u.id, u.email));

    let razorpayCount = 0;
    let paypalCount = 0;

    const transactions = (orders || []).map((o: any) => {
      const rawPaymentId = o.stripe_payment_intent_id || "";
      let gateway = "Razorpay";
      let txnId = rawPaymentId;

      if (rawPaymentId.startsWith("paypal:") || rawPaymentId.startsWith("PAYID-")) {
        gateway = "PayPal";
        txnId = rawPaymentId.replace("paypal:", "");
      } else if (rawPaymentId.startsWith("razorpay:") || rawPaymentId.startsWith("rzp_")) {
        gateway = "Razorpay";
        txnId = rawPaymentId.replace("razorpay:", "");
      } else {
        gateway = "Razorpay";
        txnId = "rzp_test_" + o.id.replace(/-/g, "").substring(0, 10);
      }

      if (o.status !== "cancelled") {
        if (gateway === "PayPal") paypalCount++;
        else razorpayCount++;
      }

      return {
        id: o.id,
        email: userMap.get(o.user_id) || "guest@example.com",
        amount: Number(o.total),
        status: o.status,
        gateway,
        stripePaymentId: txnId,
        createdAt: o.created_at,
      };
    });

    // Calculate overall metrics
    const totalTransactions = transactions.length;
    const paidTransactions = transactions.filter(t => t.status !== "cancelled");
    const totalPaid = paidTransactions.reduce((acc, t) => acc + t.amount, 0);
    const refundTransactions = transactions.filter(t => t.status === "cancelled");
    const totalRefunded = refundTransactions.reduce((acc, t) => acc + t.amount, 0);
    
    // Gateway breakdown (Razorpay vs PayPal)
    const gatewayBreakdown = {
      Razorpay: razorpayCount,
      PayPal: paypalCount,
    };

    return NextResponse.json({
      metrics: {
        totalPaid: Number(totalPaid.toFixed(2)),
        totalRefunded: Number(totalRefunded.toFixed(2)),
        transactionCount: totalTransactions,
        refundCount: refundTransactions.length,
      },
      gatewayBreakdown,
      transactions,
    });
  } catch (err) {
    console.error("Admin Payments API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
