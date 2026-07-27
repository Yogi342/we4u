import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyAdmin } from "@/lib/admin";

/**
 * ponytail: Server-side JavaScript aggregation loops through all orders and items.
 * Ceiling: ~50k orders. Upgrade path: SQL GROUP BY aggregation, index on created_at, or a dedicated analytics warehouse.
 */
export async function GET(request: Request) {
  try {
    // 1. Verify admin authorization
    const admin = await verifyAdmin(request);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // 2. Fetch all orders, order items, and products
    const [
      { data: orders, error: ordersError },
      { data: orderItems, error: itemsError },
      { data: dbProducts, error: productsError },
      { data: categories, error: categoriesError }
    ] = await Promise.all([
      supabase.from("orders").select("*").order("created_at", { ascending: true }),
      supabase.from("order_items").select("*"),
      supabase.from("products").select("id, name, slug, price, category"),
      supabase.from("categories").select("*")
    ]);

    if (ordersError || itemsError || productsError || categoriesError) {
      console.error("Analytics fetch error:", { ordersError, itemsError, productsError, categoriesError });
      return NextResponse.json({ error: "Database error fetching analytics" }, { status: 500 });
    }

    // Helper to map UUID to product ID string (e.g. prod_1)
    const mapUuidToId = (uuid: string) => {
      const suffix = uuid.split("-").pop() || "";
      const num = parseInt(suffix, 10);
      return isNaN(num) ? uuid : `prod_${num}`;
    };

    // Construct products lookup
    const productsMap = new Map();
    dbProducts?.forEach((p) => {
      productsMap.set(mapUuidToId(p.id), p);
      productsMap.set(p.id, p); // Map both formats just in case
    });

    // 3. Perform calculations
    const totalOrders = orders?.length || 0;
    const completedOrders = orders?.filter(o => o.status !== "cancelled") || [];
    const totalSales = completedOrders.reduce((acc, o) => acc + Number(o.total), 0);
    const averageOrderValue = completedOrders.length > 0 ? totalSales / completedOrders.length : 0;
    const totalDiscounts = completedOrders.reduce((acc, o) => acc + Number(o.discount_amount || 0), 0);

    // Order status counts
    const statusCounts: Record<string, number> = {
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    orders?.forEach((o) => {
      const status = o.status.toLowerCase();
      if (status in statusCounts) {
        statusCounts[status]++;
      }
    });

    // Group sales by month (Format: 'YYYY-MM')
    const monthlySalesMap: Record<string, { sales: number; count: number }> = {};
    completedOrders.forEach((o) => {
      const date = new Date(o.created_at);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      if (!monthlySalesMap[key]) {
        monthlySalesMap[key] = { sales: 0, count: 0 };
      }
      monthlySalesMap[key].sales += Number(o.total);
      monthlySalesMap[key].count += 1;
    });

    const monthlySales = Object.entries(monthlySalesMap).map(([month, data]) => ({
      month,
      sales: Number(data.sales.toFixed(2)),
      orders: data.count,
    })).sort((a, b) => a.month.localeCompare(b.month));

    // Category Sales breakdown
    const categorySalesMap: Record<string, number> = {};
    orderItems?.forEach((item) => {
      // Find order to check if it's completed
      const order = orders?.find(o => o.id === item.order_id);
      if (order && order.status !== "cancelled") {
        const prod = productsMap.get(item.product_id);
        const categoryName = prod?.category || "uncategorized";
        categorySalesMap[categoryName] = (categorySalesMap[categoryName] || 0) + (Number(item.price) * item.quantity);
      }
    });

    const categorySales = Object.entries(categorySalesMap).map(([category, amount]) => ({
      category,
      sales: Number(amount.toFixed(2)),
    }));

    // Top Selling Products
    const productUnitsMap: Record<string, { name: string; quantity: number; revenue: number }> = {};
    orderItems?.forEach((item) => {
      const order = orders?.find(o => o.id === item.order_id);
      if (order && order.status !== "cancelled") {
        const prod = productsMap.get(item.product_id);
        const prodName = prod?.name || item.product_id;
        if (!productUnitsMap[item.product_id]) {
          productUnitsMap[item.product_id] = { name: prodName, quantity: 0, revenue: 0 };
        }
        productUnitsMap[item.product_id].quantity += item.quantity;
        productUnitsMap[item.product_id].revenue += Number(item.price) * item.quantity;
      }
    });

    const topProducts = Object.values(productUnitsMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
      .map(p => ({
        ...p,
        revenue: Number(p.revenue.toFixed(2))
      }));

    return NextResponse.json({
      summary: {
        totalSales: Number(totalSales.toFixed(2)),
        totalOrders,
        averageOrderValue: Number(averageOrderValue.toFixed(2)),
        totalDiscounts: Number(totalDiscounts.toFixed(2)),
        activeProductsCount: dbProducts?.length || 0,
        activeCategoriesCount: categories?.length || 0,
      },
      statusCounts,
      monthlySales,
      categorySales,
      topProducts
    });
  } catch (err) {
    console.error("Admin Analytics API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
