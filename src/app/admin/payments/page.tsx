"use client";

import { useEffect, useState } from "react";
import { supabaseAdmin as supabase } from "@/lib/supabase/adminClient";
import { 
  CreditCard, 
  Search, 
  DollarSign, 
  TrendingUp, 
  RefreshCw, 
  AlertCircle,
  CheckCircle,
  FileText,
  Printer
} from "lucide-react";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";
import { TableSkeleton, MetricSkeleton } from "@/components/ui/TableSkeleton";

interface Transaction {
  id: string;
  email: string;
  amount: number;
  status: string;
  gateway?: string;
  stripePaymentId: string;
  createdAt: string;
}

interface PaymentMetrics {
  totalPaid: number;
  totalRefunded: number;
  transactionCount: number;
  refundCount: number;
}

export default function AdminPayments() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [metrics, setMetrics] = useState<PaymentMetrics | null>(null);
  const [gatewayBreakdown, setGatewayBreakdown] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [amountFilter, setAmountFilter] = useState("all");
  
  // Notification / actions
  const [successMsg, setSuccessMsg] = useState("");
  const [refundingId, setRefundingId] = useState<string | null>(null);

  const fetchPayments = async () => {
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

      const res = await fetch("/api/admin/payments", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error("Failed to load payment logs");
      }

      const data = await res.json();
      setTransactions(data.transactions || []);
      setMetrics(data.metrics || null);
      setGatewayBreakdown(data.gatewayBreakdown || {});
    } catch (err) {
      console.error(err);
      setError("An error occurred while loading payment transactions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleRefund = async (orderId: string, email: string) => {
    if (!confirm(`Are you sure you want to issue a refund for order placed by ${email}? This will cancel the order.`)) return;

    try {
      setRefundingId(orderId);
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      // Updating status to 'cancelled' acts as refund action
      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ orderId, status: "cancelled" })
      });

      if (!res.ok) {
        throw new Error("Failed to process refund");
      }

      setSuccessMsg("Refund completed successfully.");
      fetchPayments(); // Refresh list and metrics
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
      alert("Failed to process refund.");
    } finally {
      setRefundingId(null);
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

  // Search filter and multi-criteria matching
  const filteredTransactions = transactions.filter(t => {
    // 1. Search keyword matching
    const matchesSearch = 
      t.id.toLowerCase().includes(search.toLowerCase()) || 
      t.email.toLowerCase().includes(search.toLowerCase()) ||
      t.stripePaymentId.toLowerCase().includes(search.toLowerCase());
      
    // 2. Status matching
    const matchesStatus = 
      statusFilter === "all" || 
      t.status.toLowerCase() === statusFilter.toLowerCase();
      
    // 3. Date settled matching
    let matchesDate = true;
    if (dateFilter !== "all") {
      const txDate = new Date(t.createdAt);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - txDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (dateFilter === "today") {
        matchesDate = diffDays <= 1 && txDate.getDate() === now.getDate();
      } else if (dateFilter === "week") {
        matchesDate = diffDays <= 7;
      } else if (dateFilter === "month") {
        matchesDate = diffDays <= 30;
      } else if (dateFilter === "year") {
        matchesDate = diffDays <= 365;
      }
    }
    
    // 4. Amount matching
    let matchesAmount = true;
    if (amountFilter !== "all") {
      if (amountFilter === "under50") {
        matchesAmount = t.amount < 50;
      } else if (amountFilter === "50to200") {
        matchesAmount = t.amount >= 50 && t.amount <= 200;
      } else if (amountFilter === "over200") {
        matchesAmount = t.amount > 200;
      }
    }
    
    return matchesSearch && matchesStatus && matchesDate && matchesAmount;
  });

  if (loading) {
    return (
      <div className="flex flex-col gap-8 w-full">
        <div>
          <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">FINANCE METRICS</span>
          <h1 className="font-serif text-3xl font-extrabold text-[#3e2724] mt-0.5">Payment Management</h1>
          <p className="text-xs text-brand-muted-dark mt-1">Track transactional ledgers, Stripe payment intents, and process order cancellations.</p>
        </div>
        <MetricSkeleton />
        <div className="mt-4">
          <TableSkeleton rows={5} cols={6} />
        </div>
      </div>
    );
  }

  const statCards = [
    { 
      name: "Total Settled", 
      value: formatPrice(metrics?.totalPaid || 0), 
      desc: "Net revenue paid through gateways", 
      icon: DollarSign, 
      color: "bg-emerald-50 text-emerald-700 border-emerald-100" 
    },
    { 
      name: "Total Refunded", 
      value: formatPrice(metrics?.totalRefunded || 0), 
      desc: "Total refunded / cancelled orders", 
      icon: RefreshCw, 
      color: "bg-rose-50 text-rose-700 border-rose-100" 
    },
    { 
      name: "Transactions Count", 
      value: metrics?.transactionCount || 0, 
      desc: "Total invoices generated", 
      icon: CreditCard, 
      color: "bg-blue-50 text-blue-700 border-blue-100" 
    },
    { 
      name: "Refund Rate", 
      value: metrics && metrics.transactionCount > 0 
        ? `${Math.round((metrics.refundCount / metrics.transactionCount) * 100)}%`
        : "0%", 
      desc: "Cancellation percentage", 
      icon: TrendingUp, 
      color: "bg-purple-50 text-purple-700 border-purple-100" 
    },
  ];

  return (
    <div className="flex flex-col gap-8 w-full print-full-width">
      {/* Print styles and printable header */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          aside, header, nav, button, select, input, .no-print, th:last-child, td:last-child {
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
          .grid {
            display: grid !important;
            grid-template-cols: repeat(4, 1fr) !important;
            gap: 12px !important;
          }
          .border {
            border: 1px solid #ccc !important;
            box-shadow: none !important;
          }
        }
      ` }} />

      <div className="hidden print-header mb-6">
        <div className="text-center border-b pb-4 mb-4">
          <h1 className="text-2xl font-bold tracking-widest text-[#3e2724] uppercase">WE4U FINANCE LEDGER</h1>
          <p className="text-[10px] text-brand-muted-dark uppercase tracking-wider mt-1">
            Generated on ${new Date().toLocaleString()} | Administrator Report
          </p>
        </div>
        <div className="flex justify-between text-[10px] font-mono text-brand-muted-dark mb-4">
          <span>Status Filter: ${statusFilter.toUpperCase()}</span>
          <span>Date Filter: ${dateFilter.toUpperCase()}</span>
          <span>Amount Filter: ${amountFilter.toUpperCase()}</span>
          <span>Total Transactions: ${filteredTransactions.length}</span>
        </div>
      </div>
      
      {/* Title */}
      <div>
        <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">FINANCE METRICS</span>
        <h1 className="font-serif text-3xl font-extrabold text-[#3e2724] mt-0.5">Payment Management</h1>
        <p className="text-xs text-brand-muted-dark mt-1">Track transactional ledgers, Stripe payment intents, and process order cancellations.</p>
      </div>

      {/* Success Notification */}
      {successMsg && (
        <Animated className="p-4 bg-emerald-50 border border-emerald-200/50 text-emerald-800 rounded-sm text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </Animated>
      )}

      {/* KPI Cards */}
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

      {/* Search and Ledger Filter */}
      <div className="flex flex-col gap-4 border-b border-brand-border pb-5 no-print">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <h2 className="font-serif text-sm font-bold text-[#3e2724] flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-burgundy" /> Transaction Ledger
          </h2>
          
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-4 py-2 border border-brand-border bg-[#fffbf7] hover:bg-[#ebe5e1]/40 rounded-sm text-[10px] font-sweet font-bold tracking-wider transition-colors text-[#3e2724] shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4 text-brand-burgundy" /> PRINT LEDGER
          </button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
          {/* Status Filter */}
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-sweet text-brand-muted-dark uppercase tracking-wider font-semibold">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#fffbf7] border border-brand-border rounded-sm py-2 px-3 text-xs text-[#3e2724] focus:outline-none focus:border-brand-burgundy w-full"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled (Refunded)</option>
            </select>
          </div>

          {/* Date Filter */}
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-sweet text-brand-muted-dark uppercase tracking-wider font-semibold">Date Settled</label>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-[#fffbf7] border border-brand-border rounded-sm py-2 px-3 text-xs text-[#3e2724] focus:outline-none focus:border-brand-burgundy w-full"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>

          {/* Amount Filter */}
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-sweet text-brand-muted-dark uppercase tracking-wider font-semibold">Amount Range</label>
            <select
              value={amountFilter}
              onChange={(e) => setAmountFilter(e.target.value)}
              className="bg-[#fffbf7] border border-brand-border rounded-sm py-2 px-3 text-xs text-[#3e2724] focus:outline-none focus:border-brand-burgundy w-full"
            >
              <option value="all">All Amounts</option>
              <option value="under50">Under $50</option>
              <option value="50to200">$50 to $200</option>
              <option value="over200">Over $200</option>
            </select>
          </div>

          {/* Search Input */}
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-sweet text-brand-muted-dark uppercase tracking-wider font-semibold">Search Keywords</label>
            <div className="relative flex items-center w-full">
              <input
                type="text"
                placeholder="Order ID, Email, RZP / PayPal ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#fffbf7] border border-brand-border rounded-sm py-2 pl-3 pr-9 text-xs text-[#3e2724] focus:outline-none focus:border-brand-burgundy"
              />
              <Search className="w-3.5 h-3.5 text-[#3e2724]/50 absolute right-3" />
            </div>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="border border-brand-border rounded-md bg-[#fffbf7] shadow-xs overflow-hidden">
        <div className="overflow-x-auto min-w-full">
          <table className="min-w-full text-xs text-[#3e2724] text-left">
            <thead>
              <tr className="border-b border-brand-border bg-[#ebe5e1]/20 text-[9px] font-sweet tracking-wider text-brand-muted-dark">
                <th className="p-4">ORDER / TXN ID</th>
                <th className="p-4">GATEWAY</th>
                <th className="p-4">CUSTOMER EMAIL</th>
                <th className="p-4">STATUS</th>
                <th className="p-4">AMOUNT</th>
                <th className="p-4">DATE SETTLED</th>
                <th className="p-4 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/60">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#ebe5e1]/10 transition-colors">
                  <td className="p-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-semibold text-[11px] truncate max-w-[100px]">
                        Order #{tx.id.replace(/-/g, "").substring(0, 8).toUpperCase()}
                      </span>
                      <span className="text-[9px] font-mono text-brand-muted-dark truncate max-w-[150px]" title={tx.stripePaymentId}>
                        {tx.stripePaymentId}
                      </span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-xs text-[9px] font-sweet font-bold border ${
                      (tx.gateway || "").toLowerCase() === "paypal"
                        ? "bg-blue-50 text-blue-800 border-blue-200"
                        : "bg-emerald-50 text-emerald-800 border-emerald-200"
                    }`}>
                      {tx.gateway || "Razorpay"}
                    </span>
                  </td>
                  <td className="p-4 truncate max-w-[150px]">{tx.email}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-xs text-[9px] font-sweet border ${getStatusColor(tx.status)}`}>
                      {tx.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 font-semibold">{formatPrice(tx.amount)}</td>
                  <td className="p-4 text-brand-muted-dark">{new Date(tx.createdAt).toLocaleString()}</td>
                  <td className="p-4 text-right">
                    {tx.status.toLowerCase() !== "cancelled" ? (
                      <Interactive hover="scale" tap={true} className="inline-block">
                        <button
                          onClick={() => handleRefund(tx.id, tx.email)}
                          disabled={refundingId === tx.id}
                          className="bg-brand-burgundy text-white hover:bg-brand-burgundy/90 px-3 py-1.5 rounded-xs text-[9px] font-sweet font-bold disabled:opacity-50 transition-colors"
                        >
                          {refundingId === tx.id ? "REFUNDING..." : "REFUND"}
                        </button>
                      </Interactive>
                    ) : (
                      <span className="text-[10px] text-brand-muted-dark italic">REFUNDED</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-brand-muted-dark">No transactions found matching your criteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
