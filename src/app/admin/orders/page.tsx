"use client";

import { useEffect, useState, Fragment } from "react";
import { supabaseAdmin as supabase } from "@/lib/supabase/adminClient";
import { 
  ShoppingBag, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  User, 
  MapPin, 
  Package, 
  AlertCircle,
  CheckCircle,
  Truck
} from "lucide-react";
import { Animated, Stagger } from "@/components/ui/Animated";
import { TableSkeleton } from "@/components/ui/TableSkeleton";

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

interface Address {
  name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<Record<string, Address>>({});
  
  // Notification states
  const [successMsg, setSuccessMsg] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = async () => {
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

      const res = await fetch("/api/admin/orders", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error("Failed to load orders");
      }

      const data = await res.json();
      setOrders(data.orders || []);
    } catch (err) {
      console.error(err);
      setError("An error occurred while fetching orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Fetch address for expanded order
  const handleToggleExpand = async (orderId: string, userId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }

    setExpandedOrderId(orderId);

    if (userId && !addresses[userId]) {
      try {
        const { data, error } = await supabase
          .from("addresses")
          .select("*")
          .eq("user_id", userId)
          .eq("type", "shipping")
          .limit(1)
          .maybeSingle();

        if (!error && data) {
          setAddresses(prev => ({
            ...prev,
            [userId]: {
              name: data.name,
              phone: data.phone,
              line1: data.line1,
              line2: data.line2,
              city: data.city,
              state: data.state,
              postal_code: data.postal_code,
              country: data.country
            }
          }));
        }
      } catch (err) {
        console.error("Failed to fetch address:", err);
      }
    }
  };

  // Update order status
  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      setUpdatingId(orderId);
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ orderId, status: newStatus })
      });

      if (!res.ok) {
        throw new Error("Failed to update status");
      }

      // Update local state
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      
      setSuccessMsg(`Order status updated to ${newStatus.toUpperCase()}`);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
      alert("Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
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

  const formatPrice = (val: number) => {
    return `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Filter & Search Logic
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(search.toLowerCase()) || 
      (order.users?.email || "").toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = 
      statusFilter === "all" || 
      order.status.toLowerCase() === statusFilter.toLowerCase();
    
    return matchesSearch && matchesStatus;
  });

  const statuses = ["all", "pending", "processing", "shipped", "delivered", "cancelled"];

  if (loading) {
    return (
      <div className="flex flex-col gap-8 w-full">
        <div>
          <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy font-semibold">SHIPMENTS & FULFILLMENT</span>
          <h1 className="font-serif text-3xl font-extrabold text-[#3e2724] mt-0.5">Order Management</h1>
          <p className="text-xs text-brand-muted-dark mt-1">Track customer orders, process shipping updates, and manage fulfillment flows.</p>
        </div>
        <TableSkeleton rows={6} cols={5} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 w-full">
      
      {/* Header */}
      <div className="flex justify-between items-start gap-4 flex-wrap">
        <div>
          <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">SALES OPERATIONS</span>
          <h1 className="font-serif text-3xl font-extrabold text-[#3e2724] mt-0.5">Orders Management</h1>
          <p className="text-xs text-brand-muted-dark mt-1">Review orders, update dispatch statuses, and access customer shipping details.</p>
        </div>
      </div>

      {/* Success Notification */}
      {successMsg && (
        <Animated className="p-4 bg-emerald-50 border border-emerald-200/50 text-emerald-800 rounded-sm text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </Animated>
      )}

      {/* Filters and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between border-b border-brand-border pb-5">
        {/* Status Filters */}
        <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
          {statuses.map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 rounded-xs text-[10px] font-sweet border tracking-wider transition-colors ${
                statusFilter === status 
                  ? "bg-brand-burgundy text-white border-brand-burgundy font-bold" 
                  : "bg-white text-[#3e2724]/80 border-brand-border hover:bg-[#ebe5e1]/30"
              }`}
            >
              {status.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex items-center w-full md:w-[280px]">
          <input
            type="text"
            placeholder="Search by Order ID or Email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#fffbf7] border border-brand-border rounded-sm py-2 pl-4 pr-10 text-xs text-[#3e2724] focus:outline-none focus:border-brand-burgundy"
          />
          <Search className="w-4 h-4 text-[#3e2724]/50 absolute right-3" />
        </div>
      </div>

      {/* Orders Table */}
      <div className="border border-brand-border rounded-md bg-[#fffbf7] shadow-xs overflow-hidden">
        <div className="overflow-x-auto min-w-full">
          <table className="min-w-full text-xs text-[#3e2724] text-left">
            <thead>
              <tr className="border-b border-brand-border bg-[#ebe5e1]/20 text-[9px] font-sweet tracking-wider text-brand-muted-dark">
                <th className="p-4 w-[60px]"></th>
                <th className="p-4">ORDER ID</th>
                <th className="p-4">CUSTOMER</th>
                <th className="p-4">STATUS</th>
                <th className="p-4">TOTAL</th>
                <th className="p-4">DATE PLACED</th>
                <th className="p-4">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/60">
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                const customerAddress = order.user_id ? addresses[order.user_id] : null;
                
                return (
                  <Fragment key={order.id}>
                    {/* Primary Row */}
                    <tr key={order.id} className={`hover:bg-[#ebe5e1]/10 transition-colors ${isExpanded ? "bg-[#ebe5e1]/10" : ""}`}>
                      <td className="p-4">
                        <button 
                          onClick={() => handleToggleExpand(order.id, order.user_id)}
                          className="p-1 hover:text-brand-burgundy text-[#3e2724]/60"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </td>
                      <td className="p-4 font-semibold text-[11px]">
                        #{order.id.replace(/-/g, "").substring(0, 8).toUpperCase()}
                      </td>
                      <td className="p-4 truncate max-w-[150px]">{order.users?.email || "Guest"}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-xs text-[9px] font-sweet border ${getStatusColor(order.status)}`}>
                          {order.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4 font-semibold">{formatPrice(order.total)}</td>
                      <td className="p-4 text-brand-muted-dark">{new Date(order.created_at).toLocaleString()}</td>
                      <td className="p-4">
                        <div className="relative">
                          <select
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                            className="bg-[#fffbf7] border border-brand-border rounded-xs px-2 py-1 text-[10px] font-sweet text-[#3e2724] focus:outline-none focus:border-brand-burgundy disabled:opacity-50 cursor-pointer"
                          >
                            <option value="pending">PENDING</option>
                            <option value="processing">PROCESSING</option>
                            <option value="shipped">SHIPPED</option>
                            <option value="delivered">DELIVERED</option>
                            <option value="cancelled">CANCELLED</option>
                          </select>
                        </div>
                      </td>
                    </tr>

                    {/* Expandable Details Row */}
                    {isExpanded && (
                      <tr className="bg-[#ebe5e1]/5">
                        <td colSpan={7} className="p-6 border-b border-brand-border/60">
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                            
                            {/* Shipping Address Column */}
                            <div className="md:col-span-4 flex flex-col gap-3">
                              <span className="text-[9px] font-sweet tracking-wider text-brand-burgundy flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5" /> SHIPPING ADDRESS
                              </span>
                              {customerAddress ? (
                                <div className="text-xs text-brand-muted-dark flex flex-col gap-1">
                                  <span className="font-bold text-[#3e2724]">{customerAddress.name}</span>
                                  <span>{customerAddress.line1}</span>
                                  {customerAddress.line2 && <span>{customerAddress.line2}</span>}
                                  <span>{customerAddress.city}, {customerAddress.state} {customerAddress.postal_code}</span>
                                  <span>{customerAddress.country}</span>
                                  <span className="mt-1.5 text-[11px] font-semibold text-[#3e2724]">Phone: {customerAddress.phone}</span>
                                </div>
                              ) : (
                                <span className="text-brand-muted-dark italic">No shipping address recorded.</span>
                              )}
                            </div>

                            {/* Order Items Column */}
                            <div className="md:col-span-8 flex flex-col gap-3">
                              <span className="text-[9px] font-sweet tracking-wider text-brand-burgundy flex items-center gap-1.5">
                                <Package className="w-3.5 h-3.5" /> ITEMS SUMMARY
                              </span>
                              <div className="flex flex-col gap-2">
                                {order.order_items?.map((item) => (
                                  <div key={item.id} className="flex justify-between items-center bg-white p-3 border border-brand-border rounded-sm">
                                    <div className="flex flex-col gap-0.5">
                                      <span className="font-bold text-[#3e2724] text-xs">
                                        Product ID: {item.product_id}
                                      </span>
                                      <span className="text-[10px] text-brand-muted-dark">
                                        Unit Price: {formatPrice(item.price)}
                                      </span>
                                    </div>
                                    <div className="text-right">
                                      <span className="block font-semibold text-xs">{formatPrice(item.price * item.quantity)}</span>
                                      <span className="text-[10px] text-brand-muted-dark">Qty: {item.quantity}</span>
                                    </div>
                                  </div>
                                ))}
                                {(!order.order_items || order.order_items.length === 0) && (
                                  <span className="text-brand-muted-dark italic">No items listed for this order.</span>
                                )}
                              </div>
                            </div>

                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-brand-muted-dark">No orders matched the selected filter.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
