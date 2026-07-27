"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseAdmin as supabase } from "@/lib/supabase/adminClient";
import { 
  DollarSign, 
  ShoppingBag, 
  Package, 
  FolderTree, 
  ArrowRight, 
  AlertCircle,
  TrendingUp,
  Clock
} from "lucide-react";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";
import { TableSkeleton, MetricSkeleton } from "@/components/ui/TableSkeleton";

interface DashboardData {
  summary: {
    totalSales: number;
    totalOrders: number;
    averageOrderValue: number;
    totalDiscounts: number;
    activeProductsCount: number;
    activeCategoriesCount: number;
  };
  statusCounts: Record<string, number>;
  monthlySales: Array<{ month: string; sales: number; orders: number }>;
  categorySales: Array<{ category: string; sales: number }>;
  topProducts: Array<{ name: string; quantity: number; revenue: number }>;
}

interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  user_id: string;
  status: string;
  total: number;
  discount_amount: number;
  created_at: string;
  users: {
    email: string;
  } | null;
  order_items: OrderItem[];
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");
      
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      
      if (!token) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }

      // Fetch analytics and orders in parallel
      const [analyticsRes, ordersRes] = await Promise.all([
        fetch("/api/admin/analytics", {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch("/api/admin/orders", {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (!analyticsRes.ok) {
        const errJson = await analyticsRes.json().catch(() => ({}));
        throw new Error(`Analytics API error: ${errJson.error || analyticsRes.statusText} (${analyticsRes.status})`);
      }
      if (!ordersRes.ok) {
        const errJson = await ordersRes.json().catch(() => ({}));
        throw new Error(`Orders API error: ${errJson.error || ordersRes.statusText} (${ordersRes.status})`);
      }

      const analyticsData = await analyticsRes.json();
      const ordersData = await ordersRes.json();

      setData(analyticsData);
      setOrders(ordersData.orders || []);
    } catch (err) {
      console.error(err);
      setError("An error occurred while loading dashboard metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatPrice = (val: number) => {
    return `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending": return "bg-amber-50 text-amber-700 border-amber-200/50";
      case "processing": return "bg-blue-50 text-blue-700 border-blue-200/50";
      case "shipped": return "bg-purple-50 text-purple-700 border-purple-200/50";
      case "delivered": return "bg-emerald-50 text-emerald-700 border-emerald-200/50";
      case "cancelled": return "bg-rose-50 text-rose-700 border-rose-200/50";
      default: return "bg-slate-50 text-slate-700 border-slate-200/50";
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-8 w-full">
        <div>
          <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy font-semibold">OVERVIEW PANEL</span>
          <h1 className="font-serif text-3xl font-extrabold text-[#3e2724] mt-0.5">Dashboard Metrics</h1>
          <p className="text-xs text-brand-muted-dark mt-1">Real-time statistics on storefront sales, metrics, and catalog inventory.</p>
        </div>
        <MetricSkeleton />
        <div className="mt-4">
          <TableSkeleton rows={5} cols={5} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center max-w-[400px] mx-auto flex flex-col items-center gap-4">
        <AlertCircle className="w-8 h-8 text-brand-burgundy" />
        <div>
          <h3 className="font-serif text-sm font-bold text-[#3e2724]">Failed to Load Dashboard</h3>
          <p className="text-xs text-brand-muted-dark mt-1 leading-relaxed">{error}</p>
        </div>
        <button 
          onClick={fetchDashboardData}
          className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-2 px-6 rounded-sm font-bold"
        >
          RETRY
        </button>
      </div>
    );
  }

  const statCards = [
    { 
      name: "Total Sales", 
      value: formatPrice(data?.summary.totalSales || 0), 
      desc: "Revenue from completed orders", 
      icon: DollarSign, 
      color: "bg-emerald-50 text-emerald-700 border-emerald-100" 
    },
    { 
      name: "Total Orders", 
      value: data?.summary.totalOrders || 0, 
      desc: "Total transaction counts", 
      icon: ShoppingBag, 
      color: "bg-blue-50 text-blue-700 border-blue-100" 
    },
    { 
      name: "Active Products", 
      value: data?.summary.activeProductsCount || 0, 
      desc: "Items in catalog", 
      icon: Package, 
      color: "bg-purple-50 text-purple-700 border-purple-100" 
    },
    { 
      name: "Categories", 
      value: data?.summary.activeCategoriesCount || 0, 
      desc: "Product groups managed", 
      icon: FolderTree, 
      color: "bg-amber-50 text-amber-700 border-amber-100" 
    },
  ];

  return (
    <div className="flex flex-col gap-8 w-full">
      
      {/* 1. Page Title */}
      <div>
        <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">OVERVIEW</span>
        <h1 className="font-serif text-3xl font-extrabold text-[#3e2724] mt-0.5">Management Dashboard</h1>
        <p className="text-xs text-brand-muted-dark mt-1">Real-time status of WE4U storefront activity and catalog statistics.</p>
      </div>

      {/* 2. Stat Grid */}
      <Stagger staggerChildren={0.05} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Animated key={card.name} animation="fadeUp">
              <div className="p-5 border border-brand-border rounded-md bg-[#fffbf7] shadow-xs flex justify-between items-start">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-sweet tracking-wider text-brand-muted-dark opacity-80">{card.name.toUpperCase()}</span>
                  <span className="font-serif text-xl font-extrabold text-[#3e2724]">{card.value}</span>
                  <span className="text-[9px] text-brand-muted-dark mt-1">{card.desc}</span>
                </div>
                <div className={`w-9 h-9 rounded-sm border flex items-center justify-center ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
            </Animated>
          );
        })}
      </Stagger>

      {/* 3. Main Split Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
        
        {/* Left Col: Recent Orders */}
        <Animated className="lg:col-span-8 border border-brand-border rounded-md bg-[#fffbf7] p-5 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-brand-border pb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-burgundy" />
              <h2 className="font-serif text-sm font-bold text-[#3e2724]">Recent Orders</h2>
            </div>
            <Link 
              href="/admin/orders" 
              className="text-[9px] font-sweet tracking-wider text-brand-burgundy hover:underline flex items-center gap-1 font-bold"
            >
              MANAGE ALL <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="overflow-x-auto min-w-full">
            <table className="min-w-full text-xs text-[#3e2724] text-left">
              <thead>
                <tr className="border-b border-brand-border text-[9px] font-sweet tracking-wider text-brand-muted-dark">
                  <th className="py-2.5">ORDER ID</th>
                  <th className="py-2.5">CUSTOMER</th>
                  <th className="py-2.5">STATUS</th>
                  <th className="py-2.5">TOTAL</th>
                  <th className="py-2.5 text-right">DATE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-[#ebe5e1]/20 transition-colors">
                    <td className="py-3 font-semibold text-[11px] truncate max-w-[100px]">
                      #{order.id.replace(/-/g, "").substring(0, 8).toUpperCase()}
                    </td>
                    <td className="py-3 truncate max-w-[120px]">{order.users?.email || "Guest"}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded-xs text-[9px] font-sweet border ${getStatusColor(order.status)}`}>
                        {order.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 font-medium">{formatPrice(order.total)}</td>
                    <td className="py-3 text-right text-[10px] text-brand-muted-dark">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-brand-muted-dark">No orders found in database yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Animated>

        {/* Right Col: Top Products & Quick Links */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Top Selling Products */}
          <Animated className="border border-brand-border rounded-md bg-[#fffbf7] p-5 shadow-xs flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-brand-border pb-3">
              <TrendingUp className="w-4 h-4 text-brand-burgundy" />
              <h2 className="font-serif text-sm font-bold text-[#3e2724]">Top Products</h2>
            </div>
            
            <div className="flex flex-col gap-3.5">
              {(data?.topProducts || []).map((prod, idx) => (
                <div key={prod.name} className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-brand-burgundy/5 text-brand-burgundy flex items-center justify-center font-bold text-[10px]">
                      {idx + 1}
                    </span>
                    <span className="truncate font-serif font-bold text-[#3e2724] min-w-0">{prod.name}</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="block font-medium">{formatPrice(prod.revenue)}</span>
                    <span className="text-[9px] text-brand-muted-dark">{prod.quantity} sold</span>
                  </div>
                </div>
              ))}
              {(data?.topProducts || []).length === 0 && (
                <div className="py-4 text-center text-brand-muted-dark text-xs">No sales recorded yet.</div>
              )}
            </div>
          </Animated>

          {/* Quick Actions */}
          <Animated className="border border-brand-border rounded-md bg-[#fffbf7] p-5 shadow-xs flex flex-col gap-4">
            <h2 className="font-serif text-sm font-bold text-[#3e2724] border-b border-brand-border pb-3">Quick Actions</h2>
            <div className="flex flex-col gap-2 w-full">
              <Interactive hover="scale" className="w-full">
                <Link 
                  href="/admin/products?action=add" 
                  className="w-full border border-brand-border hover:bg-brand-burgundy hover:text-white hover:border-brand-burgundy text-center font-sweet text-[10px] tracking-widest py-3 px-4 rounded-sm block font-bold transition-all duration-200"
                >
                  ADD NEW PRODUCT
                </Link>
              </Interactive>
              <Interactive hover="scale" className="w-full">
                <Link 
                  href="/admin/categories" 
                  className="w-full border border-brand-border hover:bg-brand-burgundy hover:text-white hover:border-brand-burgundy text-center font-sweet text-[10px] tracking-widest py-3 px-4 rounded-sm block font-bold transition-all duration-200"
                >
                  MANAGE CATEGORIES
                </Link>
              </Interactive>
            </div>
          </Animated>

        </div>

      </div>

    </div>
  );
}
