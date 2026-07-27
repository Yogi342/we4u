"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, Package, MapPin, User as UserIcon, ExternalLink, X, CheckCircle2, ShieldCheck, CreditCard, Lock, Edit3, Printer } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCurrency } from "@/context/CurrencyContext";
import { supabase } from "@/lib/supabase/client";
import { useProducts } from "@/context/ProductsContext";
import { Animated, Interactive } from "@/components/ui/Animated";
import { motion, AnimatePresence } from "framer-motion";

interface OrderItem {
  name: string;
  qty: number;
  price: number;
}

interface Order {
  id: string; // short presentation format (8 chars) or full UUID
  dbId: string; // full UUID for DB matching
  date: string;
  status: string;
  total: number;
  items: OrderItem[];
}

interface Address {
  id?: string;
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, isLoading, signOut } = useAuth();
  const { formatPrice } = useCurrency();
  const { products } = useProducts();
  
  // States
  const [orders, setOrders] = useState<Order[]>([]);
  const [isFetchingOrders, setIsFetchingOrders] = useState(true);
  
  const [address, setAddress] = useState<Address>({
    name: "",
    phone: "",
    line1: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  });
  const [hasAddress, setHasAddress] = useState(false);
  const [isFetchingAddress, setIsFetchingAddress] = useState(true);

  // Edit Profile States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editLine1, setEditLine1] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editState, setEditState] = useState("");
  const [editPostalCode, setEditPostalCode] = useState("");
  const [editCountry, setEditCountry] = useState("India");
  const [profileSuccessMsg, setProfileSuccessMsg] = useState("");
  const [profileErrorMsg, setProfileErrorMsg] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Tracking Modal State
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [isCancellingId, setIsCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  // Load orders & address, subscribe to realtime order updates
  useEffect(() => {
    if (!user) return;

    // 1. Fetch Orders
    const fetchOrders = async () => {
      setIsFetchingOrders(true);
      try {
        const { data: dbOrders, error } = await supabase
          .from("orders")
          .select(`
            id,
            created_at,
            status,
            total,
            order_items (
              product_id,
              quantity,
              price
            )
          `)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        let userDbOrders: Order[] = [];

        if (error) {
          console.error("Error fetching database orders:", error);
        } else if (dbOrders) {
          userDbOrders = dbOrders.map((o: any) => ({
            id: o.id.slice(0, 8).toUpperCase(),
            dbId: o.id,
            date: new Date(o.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            status: o.status.charAt(0).toUpperCase() + o.status.slice(1),
            total: Number(o.total),
            items: (o.order_items || []).map((item: any) => {
              const prod = products.find(p => p.id === item.product_id);
              return {
                name: prod ? prod.name : "Premium Item",
                qty: item.quantity,
                price: Number(item.price),
              };
            }),
          }));
        }

        setOrders(userDbOrders);
      } catch (err) {
        console.error("Order load error:", err);
      } finally {
        setIsFetchingOrders(false);
      }
    };

    // 2. Fetch Shipping Address
    const fetchAddress = async () => {
      setIsFetchingAddress(true);
      try {
        const { data: addrData, error } = await supabase
          .from("addresses")
          .select("*")
          .eq("user_id", user.id)
          .limit(1)
          .maybeSingle();

        if (error) {
          console.error("Error fetching address:", error);
        } else if (addrData) {
          const loadedAddress = {
            name: addrData.name,
            phone: addrData.phone,
            line1: addrData.line1,
            city: addrData.city,
            state: addrData.state,
            postalCode: addrData.postal_code,
            country: addrData.country,
          };
          setAddress(loadedAddress);
          setHasAddress(true);
          
          // Populate edit fields
          setEditLine1(loadedAddress.line1);
          setEditCity(loadedAddress.city);
          setEditState(loadedAddress.state);
          setEditPostalCode(loadedAddress.postalCode);
          setEditCountry(loadedAddress.country);
        }
      } catch (err) {
        console.error("Address fetch error:", err);
      } finally {
        setIsFetchingAddress(false);
      }
    };

    fetchOrders();
    fetchAddress();

    // Initialize edit fields from metadata
    setEditName(user.user_metadata?.full_name || "");
    setEditPhone(user.user_metadata?.phone || "");

    // 3. Subscribe to Realtime postgres changes on public.orders for this user
    const channel = supabase
      .channel(`user-orders-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const updatedDbOrder = payload.new;
          setOrders((prev) =>
            prev.map((o) => {
              if (o.dbId === updatedDbOrder.id) {
                const updatedStatus = updatedDbOrder.status.charAt(0).toUpperCase() + updatedDbOrder.status.slice(1);
                
                // If tracking modal is open for this order, update it live
                setTrackedOrder((curr) => {
                  if (curr && curr.dbId === updatedDbOrder.id) {
                    return { ...curr, status: updatedStatus };
                  }
                  return curr;
                });

                return {
                  ...o,
                  status: updatedStatus,
                };
              }
              return o;
            })
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  if (isLoading || (user && (isFetchingOrders || isFetchingAddress))) {
    return (
      <div className="bg-brand-bg min-h-screen flex items-center justify-center">
        <div className="text-center flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand-burgundy border-t-transparent rounded-full animate-spin" />
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-widest">LOADING PORTAL...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const displayName = user.user_metadata?.full_name || "Valued Customer";
  const joinedDate = new Date(user.created_at).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const handleLogout = async () => {
    await signOut();
    router.push("/login");
  };

  const handleCancelOrder = async (order: Order) => {
    const confirmCancel = window.confirm(`Are you sure you want to cancel Order #${order.id}?`);
    if (!confirmCancel) return;

    setIsCancellingId(order.dbId);
    try {
      const response = await fetch("/api/orders/cancel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: order.dbId,
          userId: user.id,
        }),
      });

      const result = await response.json();
      if (!response.ok || result.error) {
        throw new Error(result.error || "Failed to cancel order");
      }

      // Update state locally
      setOrders(prev => prev.map(o => o.dbId === order.dbId ? { ...o, status: "Cancelled" } : o));
    } catch (err: any) {
      console.error("Cancel order error:", err);
      alert(err.message || "Failed to cancel order. Please try again.");
    } finally {
      setIsCancellingId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileSuccessMsg("");
    setProfileErrorMsg("");

    try {
      // 1. Update Auth profile metadata (full name, phone)
      const { error: authError } = await supabase.auth.updateUser({
        data: {
          full_name: editName,
          phone: editPhone,
        },
        ...(editPassword ? { password: editPassword } : {}),
      });

      if (authError) throw authError;

      // 2. Update/Insert Address Table
      const addressPayload = {
        user_id: user.id,
        name: editName,
        phone: editPhone,
        line1: editLine1,
        city: editCity,
        state: editState,
        postal_code: editPostalCode,
        country: editCountry,
      };

      if (hasAddress) {
        const { error: addrError } = await supabase
          .from("addresses")
          .update(addressPayload)
          .eq("user_id", user.id);
        if (addrError) throw addrError;
      } else {
        const { error: addrError } = await supabase
          .from("addresses")
          .insert(addressPayload);
        if (addrError) throw addrError;
        setHasAddress(true);
      }

      // Update local address state representation
      setAddress({
        name: editName,
        phone: editPhone,
        line1: editLine1,
        city: editCity,
        state: editState,
        postalCode: editPostalCode,
        country: editCountry,
      });

      setProfileSuccessMsg("Profile and address details updated successfully.");
      setIsEditingProfile(false);
      setEditPassword(""); // clear password field
    } catch (err: any) {
      console.error("Save profile error:", err);
      setProfileErrorMsg(err.message || "Failed to update profile details. Please try again.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Timeline percentage calculator
  const getTrackingPercent = (status: string) => {
    const s = status.toLowerCase();
    if (s === "pending") return 15;
    if (s === "processing") return 45;
    if (s === "shipped") return 75;
    if (s === "delivered") return 100;
    return 0; // cancelled
  };

  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16 print-full-width">
      {/* Print styles and statement header */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          /* Hide storefront layout, navigation, footer, buttons, and panels */
          header, footer, nav, button, a, .no-print, .lg\\:col-span-4, .announcement-bar, [role="dialog"], .pb-8.mb-10.flex {
            display: none !important;
          }
          .print-header {
            display: block !important;
          }
          main {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
          }
          .lg\\:col-span-8 {
            width: 100% !important;
            max-width: 100% !important;
          }
          .border {
            border: 1px solid #ccc !important;
            box-shadow: none !important;
            margin-bottom: 20px !important;
          }
        }
      ` }} />

      <div className="hidden print-header mb-6">
        <div className="text-center border-b pb-4 mb-4">
          <h1 className="text-2xl font-serif font-bold tracking-widest text-brand-dark">WE4U CUSTOMER STATEMENT</h1>
          <p className="text-[10px] text-brand-muted-dark uppercase tracking-wider mt-1">
            Generated on ${new Date().toLocaleDateString()}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 text-xs mb-6 border-b pb-4">
          <div>
            <h3 className="font-bold text-[10px] font-sweet text-brand-burgundy uppercase mb-1">Customer Account</h3>
            <p className="font-semibold text-brand-dark">${user?.user_metadata?.full_name || "Valued Customer"}</p>
            <p className="text-brand-muted-dark">${user?.email}</p>
            <p className="text-brand-muted-dark">${user?.user_metadata?.phone || address.phone || "No phone listed"}</p>
          </div>
          <div>
            <h3 className="font-bold text-[10px] font-sweet text-brand-burgundy uppercase mb-1">Primary Shipping Address</h3>
            {hasAddress ? (
              <>
                <p className="font-semibold text-brand-dark">${address.name}</p>
                <p className="text-brand-muted-dark">${address.line1}</p>
                <p className="text-brand-muted-dark">${address.city}, ${address.state} ${address.postalCode}</p>
                <p className="text-brand-muted-dark">${address.country}</p>
              </>
            ) : (
              <p className="text-brand-muted-dark italic">No shipping address on file</p>
            )}
          </div>
        </div>
      </div>
      <div className="max-w-[1280px] mx-auto px-4 md:px-6">
        
        {/* Welcome Row */}
        <div className="border-b border-brand-border pb-8 mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">CUSTOMER PORTAL</span>
            <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1">Hello, {displayName}</h1>
            <p className="text-xs text-brand-muted-dark mt-0.5">Member since {joinedDate}</p>
          </div>
          
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 border border-brand-border hover:border-brand-burgundy rounded-sm py-2.5 px-5 text-xs text-brand-dark transition-all duration-150 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-brand-burgundy" /> LOG OUT
          </button>
        </div>

        {/* Success/Error Alerts */}
        {profileSuccessMsg && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-md flex items-center gap-2 text-xs">
            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 flex-shrink-0" />
            <span>{profileSuccessMsg}</span>
          </div>
        )}
        {profileErrorMsg && (
          <div className="mb-6 p-4 bg-brand-burgundy/10 border border-brand-burgundy/25 text-brand-burgundy rounded-md flex items-center gap-2 text-xs">
            <X className="w-4.5 h-4.5 text-brand-burgundy flex-shrink-0" />
            <span>{profileErrorMsg}</span>
          </div>
        )}

        {/* 2-Column Portal Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Order History */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-brand-burgundy" />
                <h2 className="font-serif text-xl font-bold text-brand-dark">Order History</h2>
              </div>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-brand-border bg-brand-bg hover:bg-brand-muted/20 rounded-sm text-[10px] font-sweet font-bold tracking-wider transition-colors text-brand-dark cursor-pointer no-print"
              >
                <Printer className="w-3.5 h-3.5 text-brand-burgundy" /> PRINT STATEMENT
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-brand-border rounded-md bg-brand-bg flex flex-col items-center gap-2">
                <p className="text-xs text-brand-muted-dark">You haven't placed any orders yet.</p>
                <Link href="/collections" className="text-[10px] font-sweet text-brand-burgundy underline hover:text-brand-burgundy/80">
                  Shop Our New In Collection
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                {orders.map((order, idx) => (
                  <div key={order.id || idx} className="border border-brand-border rounded-md bg-brand-bg overflow-hidden shadow-xs">
                    {/* Header Row */}
                    <div className="bg-brand-muted/10 border-b border-brand-border px-5 py-4 flex flex-wrap justify-between items-center gap-4 text-xs">
                      <div className="flex gap-6">
                        <div>
                          <span className="text-[9px] font-sweet text-brand-muted-dark block">ORDER NUMBER</span>
                          <span className="font-bold text-brand-dark">#{order.id}</span>
                        </div>
                        <div>
                          <span className="text-[9px] font-sweet text-brand-muted-dark block">DATE PLACED</span>
                          <span className="text-brand-dark font-medium">{order.date}</span>
                        </div>
                        <div>
                          <span className="text-[9px] font-sweet text-brand-muted-dark block">STATUS</span>
                          <span className={`font-bold ${
                            order.status.toLowerCase() === "shipped" || order.status.toLowerCase() === "delivered" 
                              ? "text-emerald-600" 
                              : order.status.toLowerCase() === "cancelled"
                              ? "text-brand-burgundy"
                              : "text-blue-600"
                          }`}>{order.status}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-[9px] font-sweet text-brand-muted-dark block text-right">TOTAL PAID</span>
                        <span className="font-bold text-brand-burgundy">{formatPrice(order.total)}</span>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="p-5 flex flex-col gap-4">
                      {order.items.map((item, itemIdx) => (
                        <div key={itemIdx} className="flex justify-between items-center text-xs">
                          <div>
                            <span className="font-bold text-brand-dark">{item.name}</span>
                            <span className="text-[9px] font-sweet text-brand-muted-dark block mt-0.5">QTY: {item.qty}</span>
                          </div>
                          <span className="font-semibold text-brand-dark">{formatPrice(item.price * item.qty)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Bottom Actions */}
                    <div className="border-t border-brand-border px-5 py-3 flex justify-between items-center">
                      <div>
                        {(order.status.toLowerCase() === "pending" || order.status.toLowerCase() === "processing") && (
                          <button
                            onClick={() => handleCancelOrder(order)}
                            disabled={isCancellingId === order.dbId}
                            className="text-[10px] font-sweet text-brand-burgundy hover:underline cursor-pointer disabled:opacity-50"
                          >
                            {isCancellingId === order.dbId ? "CANCELLING..." : "CANCEL ORDER"}
                          </button>
                        )}
                      </div>
                      <button 
                        onClick={() => setTrackedOrder(order)}
                        className="flex items-center gap-1 text-[10px] font-sweet text-brand-burgundy hover:underline cursor-pointer"
                      >
                        TRACK SHIPMENT <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Address and Profile Panel */}
          <div className="lg:col-span-4 flex flex-col gap-8">
            
            {/* View Profile / Address Mode */}
            {!isEditingProfile ? (
              <div className="flex flex-col gap-6">
                {/* Personal Info Display */}
                <div className="border border-brand-border rounded-md p-5 bg-brand-bg flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-brand-border pb-2">
                    <div className="flex items-center gap-2">
                      <UserIcon className="w-4.5 h-4.5 text-brand-burgundy" />
                      <h3 className="font-serif text-xs font-bold text-brand-dark">ACCOUNT PROFILE</h3>
                    </div>
                    <button
                      onClick={() => setIsEditingProfile(true)}
                      className="text-brand-muted-dark hover:text-brand-burgundy transition-colors"
                      aria-label="Edit Profile"
                    >
                      <Edit3 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                  <div className="text-xs text-brand-muted-dark flex flex-col gap-1">
                    <span className="font-bold text-brand-dark">{displayName}</span>
                    <span>{user.email}</span>
                    <span className="mt-2 text-[10px] font-sweet text-brand-dark">
                      PHONE: {user.user_metadata?.phone || "No phone added"}
                    </span>
                  </div>
                </div>

                {/* Shipping Address Display */}
                <div className="border border-brand-border rounded-md p-5 bg-brand-bg flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-brand-border pb-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4.5 h-4.5 text-brand-burgundy" />
                      <h3 className="font-serif text-xs font-bold text-brand-dark">DEFAULT ADDRESS</h3>
                    </div>
                    <button
                      onClick={() => setIsEditingProfile(true)}
                      className="text-brand-muted-dark hover:text-brand-burgundy transition-colors"
                      aria-label="Edit Address"
                    >
                      <Edit3 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                  <div className="text-xs text-brand-muted-dark flex flex-col gap-1.5">
                    {hasAddress ? (
                      <>
                        <span className="font-bold text-brand-dark">{address.name}</span>
                        <span>{address.line1}</span>
                        <span>{address.city}, {address.state} {address.postalCode}</span>
                        <span>{address.country}</span>
                      </>
                    ) : (
                      <span className="italic text-brand-muted-dark/70">No shipping address added yet. Click edit to add address.</span>
                    )}
                  </div>
                </div>

                <Interactive hover="scale" tap={true} className="w-full">
                  <button
                    onClick={() => setIsEditingProfile(true)}
                    className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest h-11 rounded-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
                  >
                    EDIT ACCOUNT DETAILS
                  </button>
                </Interactive>
              </div>
            ) : (
              // Edit Profile / Address Form Mode
              <form onSubmit={handleSaveProfile} className="border border-brand-border rounded-md p-5 bg-brand-bg flex flex-col gap-5">
                <div className="flex items-center justify-between border-b border-brand-border pb-2">
                  <h3 className="font-serif text-xs font-bold text-brand-dark">EDIT PROFILE DETAILS</h3>
                  <button 
                    type="button" 
                    onClick={() => {
                      setIsEditingProfile(false);
                      setProfileErrorMsg("");
                    }} 
                    className="text-brand-muted-dark hover:text-brand-burgundy"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Profile Fields */}
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-sweet text-brand-dark">Full Name</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="bg-brand-bg border border-brand-border rounded-sm py-1.5 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-sweet text-brand-dark">Phone Number</label>
                    <input
                      type="text"
                      required
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="bg-brand-bg border border-brand-border rounded-sm py-1.5 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors"
                      placeholder="e.g. +91 9876543210"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-sweet text-brand-dark">New Password (leave blank to keep current)</label>
                    <input
                      type="password"
                      value={editPassword}
                      onChange={(e) => setEditPassword(e.target.value)}
                      className="bg-brand-bg border border-brand-border rounded-sm py-1.5 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors"
                      placeholder="••••••••"
                      minLength={6}
                    />
                  </div>
                </div>

                <div className="border-t border-brand-border pt-3 mt-1 flex flex-col gap-3">
                  <h4 className="font-serif text-[11px] font-bold text-brand-dark">SHIPPING ADDRESS</h4>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-sweet text-brand-dark">Address Line 1</label>
                    <input
                      type="text"
                      required
                      value={editLine1}
                      onChange={(e) => setEditLine1(e.target.value)}
                      className="bg-brand-bg border border-brand-border rounded-sm py-1.5 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors"
                      placeholder="123 Main St"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-sweet text-brand-dark">City</label>
                      <input
                        type="text"
                        required
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                        className="bg-brand-bg border border-brand-border rounded-sm py-1.5 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-sweet text-brand-dark">State</label>
                      <input
                        type="text"
                        required
                        value={editState}
                        onChange={(e) => setEditState(e.target.value)}
                        className="bg-brand-bg border border-brand-border rounded-sm py-1.5 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-sweet text-brand-dark">Postal Code</label>
                      <input
                        type="text"
                        required
                        value={editPostalCode}
                        onChange={(e) => setEditPostalCode(e.target.value)}
                        className="bg-brand-bg border border-brand-border rounded-sm py-1.5 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-sweet text-brand-dark">Country</label>
                      <input
                        type="text"
                        required
                        value={editCountry}
                        onChange={(e) => setEditCountry(e.target.value)}
                        className="bg-brand-bg border border-brand-border rounded-sm py-1.5 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingProfile(false);
                      setProfileErrorMsg("");
                    }}
                    className="flex-1 bg-brand-bg border border-brand-border text-brand-dark text-[10px] font-sweet tracking-widest h-10 rounded-sm hover:border-brand-burgundy transition-colors"
                  >
                    CANCEL
                  </button>
                  <Interactive hover="scale" tap={true} className="flex-1">
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest h-10 rounded-sm flex items-center justify-center gap-1 shadow-sm disabled:opacity-50"
                    >
                      {isSavingProfile ? "SAVING..." : "SAVE DETAILS"}
                    </button>
                  </Interactive>
                </div>
              </form>
            )}

          </div>

        </div>

      </div>

      {/* Order Tracking Timeline Modal Overlay */}
      <AnimatePresence>
        {trackedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setTrackedOrder(null)}
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-brand-bg max-w-[500px] w-full border border-brand-border rounded-md p-6 shadow-2xl z-10 flex flex-col gap-6 relative"
            >
              <button 
                type="button" 
                onClick={() => setTrackedOrder(null)}
                className="absolute top-4 right-4 text-brand-dark hover:text-brand-burgundy transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <span className="text-[9px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">SHIPMENT LIVE FEED</span>
                <h3 className="font-serif text-xl font-bold text-brand-dark mt-1">Track Order #{trackedOrder.id}</h3>
                <p className="text-[10px] text-brand-muted-dark mt-0.5">Placed on {trackedOrder.date}</p>
              </div>

              {trackedOrder.status.toLowerCase() === "cancelled" ? (
                <div className="text-center py-6 flex flex-col items-center gap-2 border border-brand-burgundy/20 bg-brand-burgundy/5 rounded-sm">
                  <span className="text-brand-burgundy font-bold text-xs">This order has been cancelled.</span>
                  <p className="text-[10px] text-brand-muted-dark max-w-[280px]">For details, please check your email or contact support at support.we4u@gmail.com.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-8 my-4 relative">
                  
                  {/* Timeline connecting line */}
                  <div className="absolute left-[15px] top-4 bottom-4 w-[2px] bg-brand-border z-0" />
                  
                  {/* Realtime progress bar filler */}
                  <motion.div 
                    initial={{ height: "0%" }}
                    animate={{ height: `${getTrackingPercent(trackedOrder.status)}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="absolute left-[15px] top-4 w-[2px] bg-emerald-500 origin-top z-0"
                  />

                  {/* Step 1: Pending */}
                  <div className="flex gap-4 items-start z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                      getTrackingPercent(trackedOrder.status) >= 15 
                        ? "bg-emerald-500 border-emerald-500 text-white shadow-sm" 
                        : "bg-brand-bg border-brand-border text-brand-muted-dark"
                    }`}>
                      {getTrackingPercent(trackedOrder.status) >= 15 ? "✓" : "1"}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-brand-dark block">Order Confirmed</span>
                      <span className="text-[10px] text-brand-muted-dark">We have received your payment and order details.</span>
                    </div>
                  </div>

                  {/* Step 2: Processing */}
                  <div className="flex gap-4 items-start z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                      getTrackingPercent(trackedOrder.status) >= 45 
                        ? "bg-emerald-500 border-emerald-500 text-white shadow-sm" 
                        : "bg-brand-bg border-brand-border text-brand-muted-dark"
                    }`}>
                      {getTrackingPercent(trackedOrder.status) >= 45 ? "✓" : "2"}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-brand-dark block">In Production / Processing</span>
                      <span className="text-[10px] text-brand-muted-dark">Your styles are being hand-packed and prepared.</span>
                    </div>
                  </div>

                  {/* Step 3: Shipped */}
                  <div className="flex gap-4 items-start z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                      getTrackingPercent(trackedOrder.status) >= 75 
                        ? "bg-emerald-500 border-emerald-500 text-white shadow-sm" 
                        : "bg-brand-bg border-brand-border text-brand-muted-dark"
                    }`}>
                      {getTrackingPercent(trackedOrder.status) >= 75 ? "✓" : "3"}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-brand-dark block">Shipped / In Transit</span>
                      <span className="text-[10px] text-brand-muted-dark">Shipment handed over to courier partner. Tracking ID active.</span>
                    </div>
                  </div>

                  {/* Step 4: Delivered */}
                  <div className="flex gap-4 items-start z-10">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                      getTrackingPercent(trackedOrder.status) >= 100 
                        ? "bg-emerald-500 border-emerald-500 text-white shadow-sm" 
                        : "bg-brand-bg border-brand-border text-brand-muted-dark"
                    }`}>
                      {getTrackingPercent(trackedOrder.status) >= 100 ? "✓" : "4"}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-brand-dark block">Delivered</span>
                      <span className="text-[10px] text-brand-muted-dark">Parcel safely delivered at your doorstep.</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 justify-center text-[10px] text-brand-muted-dark opacity-80 border-t border-brand-border/60 pt-4 mt-2">
                <ShieldCheck className="w-4 h-4 text-brand-burgundy animate-pulse" />
                <span>Live status synced automatically with database</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
