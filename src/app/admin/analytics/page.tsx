"use client";

import { useEffect, useState } from "react";
import { supabaseAdmin as supabase } from "@/lib/supabase/adminClient";
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Users, 
  Percent, 
  AlertCircle,
  BarChart2
} from "lucide-react";
import { Animated, Stagger } from "@/components/ui/Animated";
import { TableSkeleton, MetricSkeleton } from "@/components/ui/TableSkeleton";

interface AnalyticsData {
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

export default function AdminAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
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

      const res = await fetch("/api/admin/analytics", {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error("Failed to fetch analytics data");
      }

      const resData = await res.json();
      setData(resData);
    } catch (err) {
      console.error(err);
      setError("An error occurred while loading analytics metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const formatPrice = (val: number) => {
    return `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-8 w-full">
        <div>
          <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy font-semibold">PERFORMANCE INTELLIGENCE</span>
          <h1 className="font-serif text-3xl font-extrabold text-[#3e2724] mt-0.5">Store Analytics</h1>
          <p className="text-xs text-brand-muted-dark mt-1">Detailed metric analysis of storefront performance, orders, and sales trends.</p>
        </div>
        <MetricSkeleton />
        <div className="mt-4">
          <TableSkeleton rows={5} cols={4} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center max-w-[400px] mx-auto flex flex-col items-center gap-4">
        <AlertCircle className="w-8 h-8 text-brand-burgundy" />
        <div>
          <h3 className="font-serif text-sm font-bold text-[#3e2724]">Failed to Load Analytics</h3>
          <p className="text-xs text-brand-muted-dark mt-1 leading-relaxed">{error}</p>
        </div>
        <button 
          onClick={fetchAnalytics}
          className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-2 px-6 rounded-sm font-bold"
        >
          RETRY
        </button>
      </div>
    );
  }

  const kpis = [
    { name: "Gross Revenue", value: formatPrice(data?.summary.totalSales || 0), icon: DollarSign, change: "+12.4% vs last month" },
    { name: "Average Order Value", value: formatPrice(data?.summary.averageOrderValue || 0), icon: TrendingUp, change: "+3.2% vs last month" },
    { name: "Transaction Volume", value: `${data?.summary.totalOrders || 0} sales`, icon: ShoppingBag, change: "+8.1% vs last week" },
    { name: "Promo Discounts", value: formatPrice(data?.summary.totalDiscounts || 0), icon: Percent, change: "10% active coupon usage" }
  ];

  // SVG Area Sales Chart Logic
  const monthlyData = data?.monthlySales || [];
  const maxSalesVal = Math.max(...monthlyData.map(d => d.sales), 100);
  
  // Chart dimensions
  const chartWidth = 500;
  const chartHeight = 200;
  const padding = { top: 20, right: 30, bottom: 30, left: 50 };
  
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  // Generate points
  const points = monthlyData.map((d, i) => {
    const x = padding.left + (i / (monthlyData.length - 1 || 1)) * innerWidth;
    const y = padding.top + innerHeight - (d.sales / maxSalesVal) * innerHeight;
    return { x, y, label: d.month, val: d.sales };
  });

  // SVG path for line
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  // SVG path for filled area
  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} ${padding.top + innerHeight} L ${points[0].x} ${padding.top + innerHeight} Z`
    : "";

  // Category sales metrics
  const categorySales = data?.categorySales || [];
  const totalCategorySales = categorySales.reduce((acc, c) => acc + c.sales, 0) || 1;

  return (
    <div className="flex flex-col gap-8 w-full">
      
      {/* Page Title */}
      <div>
        <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">ANALYTICS</span>
        <h1 className="font-serif text-3xl font-extrabold text-[#3e2724] mt-0.5">Business Intelligence</h1>
        <p className="text-xs text-brand-muted-dark mt-1">Deep-dive performance metrics, sales graphs, and category distributions.</p>
      </div>

      {/* KPI Cards */}
      <Stagger staggerChildren={0.05} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Animated key={kpi.name} animation="fadeUp">
              <div className="p-5 border border-brand-border rounded-md bg-[#fffbf7] shadow-xs flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-brand-muted-dark">
                  <span className="text-[10px] font-sweet tracking-wider">{kpi.name.toUpperCase()}</span>
                  <Icon className="w-4 h-4 text-brand-burgundy opacity-85" />
                </div>
                <span className="font-serif text-xl font-extrabold text-[#3e2724]">{kpi.value}</span>
                <span className="text-[9px] text-emerald-700 font-medium">{kpi.change}</span>
              </div>
            </Animated>
          );
        })}
      </Stagger>

      {/* Graphs Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
        
        {/* Sales Performance Area Chart */}
        <Animated className="lg:col-span-8 border border-brand-border rounded-md bg-[#fffbf7] p-5 shadow-xs flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-brand-border pb-3">
            <h2 className="font-serif text-sm font-bold text-[#3e2724]">Sales Over Time</h2>
            <span className="text-[9px] font-sweet text-brand-burgundy tracking-wider bg-brand-burgundy/5 px-2 py-0.5 rounded-xs border border-brand-burgundy/20">MONTHLY</span>
          </div>

          {monthlyData.length > 0 ? (
            <div className="w-full h-full flex flex-col items-center">
              <svg 
                viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
                className="w-full max-w-[600px] h-auto overflow-visible select-none"
              >
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a94c58" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#a94c58" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const y = padding.top + ratio * innerHeight;
                  return (
                    <line 
                      key={ratio} 
                      x1={padding.left} 
                      y1={y} 
                      x2={chartWidth - padding.right} 
                      y2={y} 
                      stroke="#ebe5e1" 
                      strokeWidth="1"
                      strokeDasharray="4"
                    />
                  );
                })}

                {/* Y-Axis Labels */}
                {[0, 0.5, 1].map((ratio) => {
                  const val = maxSalesVal * (1 - ratio);
                  const y = padding.top + ratio * innerHeight + 4;
                  return (
                    <text 
                      key={ratio} 
                      x={padding.left - 10} 
                      y={y} 
                      className="text-[9px] fill-[#3e2724]/70 text-right font-sweet text-anchor-end"
                      textAnchor="end"
                    >
                      ${Math.round(val)}
                    </text>
                  );
                })}

                {/* Filled Area */}
                {areaPath && (
                  <path d={areaPath} fill="url(#areaGradient)" />
                )}

                {/* Line Path */}
                {linePath && (
                  <path 
                    d={linePath} 
                    fill="none" 
                    stroke="#a94c58" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                  />
                )}

                {/* Points & Labels */}
                {points.map((p, idx) => (
                  <g key={idx}>
                    <circle 
                      cx={p.x} 
                      cy={p.y} 
                      r="4" 
                      fill="#fffbf7" 
                      stroke="#a94c58" 
                      strokeWidth="2" 
                      className="cursor-pointer hover:r-5 transition-all"
                    />
                    {/* Tooltip value */}
                    <text 
                      x={p.x} 
                      y={p.y - 8} 
                      className="text-[8px] fill-brand-burgundy font-bold text-center font-sweet" 
                      textAnchor="middle"
                    >
                      ${Math.round(p.val)}
                    </text>
                    {/* X-Axis labels */}
                    <text 
                      x={p.x} 
                      y={padding.top + innerHeight + 15} 
                      className="text-[8px] fill-[#3e2724]/65 text-center font-sweet" 
                      textAnchor="middle"
                    >
                      {p.label.split("-").pop()}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          ) : (
            <div className="py-16 text-center text-brand-muted-dark text-xs">Insufficient transaction data to plot trend line.</div>
          )}
        </Animated>

        {/* Category breakdown bar chart */}
        <Animated className="lg:col-span-4 border border-brand-border rounded-md bg-[#fffbf7] p-5 shadow-xs flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-brand-border pb-3">
            <BarChart2 className="w-4 h-4 text-brand-burgundy" />
            <h2 className="font-serif text-sm font-bold text-[#3e2724]">Sales by Category</h2>
          </div>

          <div className="flex flex-col gap-4">
            {categorySales.map((cat) => {
              const pct = (cat.sales / totalCategorySales) * 100;
              return (
                <div key={cat.category} className="flex flex-col gap-1 text-xs">
                  <div className="flex justify-between font-sweet text-[10px]">
                    <span className="font-bold text-brand-muted-dark uppercase">{cat.category}</span>
                    <span>{formatPrice(cat.sales)} ({Math.round(pct)}%)</span>
                  </div>
                  {/* Progress bar capsule */}
                  <div className="h-2 w-full bg-brand-border rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-brand-burgundy rounded-full transition-all duration-500" 
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
            {categorySales.length === 0 && (
              <div className="py-8 text-center text-brand-muted-dark text-xs">No categorizable sales recorded.</div>
            )}
          </div>
        </Animated>

      </div>

    </div>
  );
}
