"use client";

import Link from "next/link";
import { ExternalLink, ShoppingBag, BarChart3, Package, FolderTree, CreditCard, ShieldCheck } from "lucide-react";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";

export default function AdminDashboard() {
  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto flex flex-col gap-8">
      <Animated animation="fadeUp" className="bg-brand-bg border border-brand-border rounded-md p-8 shadow-xs">
        <h1 className="font-serif text-3xl font-extrabold text-brand-dark mb-2">Shopify Headless Store Dashboard</h1>
        <p className="text-xs text-brand-muted-dark leading-relaxed max-w-2xl">
          Your Next.js store is connected to <strong>zze0ac-fj.myshopify.com</strong> via Shopify Storefront GraphQL API. All products, orders, inventory, customers, and analytics are managed inside Shopify Admin.
        </p>

        <div className="mt-6 bg-emerald-50 border border-emerald-200 p-4 rounded-sm text-xs text-emerald-800 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>Shopify single source of truth is active. 0 local database dependencies.</span>
        </div>
      </Animated>

      <Stagger staggerChildren={0.08} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Animated animation="fadeUp">
          <Interactive hover="lift" tap={false} className="h-full">
            <a
              href="https://admin.shopify.com/store/zze0ac-fj/products"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col gap-3 p-6 bg-brand-bg border border-brand-border rounded-md h-full hover:border-brand-burgundy transition-colors shadow-xs group"
            >
              <div className="flex items-center justify-between text-brand-burgundy">
                <Package className="w-6 h-6" />
                <ExternalLink className="w-4 h-4 text-brand-muted-dark group-hover:text-brand-burgundy transition-colors" />
              </div>
              <div>
                <h3 className="font-serif text-sm font-bold text-brand-dark">Products</h3>
                <p className="text-[11px] text-brand-muted-dark mt-1">Manage catalog, variants, prices & stock</p>
              </div>
            </a>
          </Interactive>
        </Animated>

        <Animated animation="fadeUp">
          <Interactive hover="lift" tap={false} className="h-full">
            <a
              href="https://admin.shopify.com/store/zze0ac-fj/orders"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col gap-3 p-6 bg-brand-bg border border-brand-border rounded-md h-full hover:border-brand-burgundy transition-colors shadow-xs group"
            >
              <div className="flex items-center justify-between text-brand-burgundy">
                <ShoppingBag className="w-6 h-6" />
                <ExternalLink className="w-4 h-4 text-brand-muted-dark group-hover:text-brand-burgundy transition-colors" />
              </div>
              <div>
                <h3 className="font-serif text-sm font-bold text-brand-dark">Orders</h3>
                <p className="text-[11px] text-brand-muted-dark mt-1">Fulfill orders & manage refunds</p>
              </div>
            </a>
          </Interactive>
        </Animated>

        <Animated animation="fadeUp">
          <Interactive hover="lift" tap={false} className="h-full">
            <a
              href="https://admin.shopify.com/store/zze0ac-fj/collections"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col gap-3 p-6 bg-brand-bg border border-brand-border rounded-md h-full hover:border-brand-burgundy transition-colors shadow-xs group"
            >
              <div className="flex items-center justify-between text-brand-burgundy">
                <FolderTree className="w-6 h-6" />
                <ExternalLink className="w-4 h-4 text-brand-muted-dark group-hover:text-brand-burgundy transition-colors" />
              </div>
              <div>
                <h3 className="font-serif text-sm font-bold text-brand-dark">Collections</h3>
                <p className="text-[11px] text-brand-muted-dark mt-1">Manage categories & product tags</p>
              </div>
            </a>
          </Interactive>
        </Animated>

        <Animated animation="fadeUp">
          <Interactive hover="lift" tap={false} className="h-full">
            <a
              href="https://admin.shopify.com/store/zze0ac-fj/analytics"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col gap-3 p-6 bg-brand-bg border border-brand-border rounded-md h-full hover:border-brand-burgundy transition-colors shadow-xs group"
            >
              <div className="flex items-center justify-between text-brand-burgundy">
                <BarChart3 className="w-6 h-6" />
                <ExternalLink className="w-4 h-4 text-brand-muted-dark group-hover:text-brand-burgundy transition-colors" />
              </div>
              <div>
                <h3 className="font-serif text-sm font-bold text-brand-dark">Analytics</h3>
                <p className="text-[11px] text-brand-muted-dark mt-1">Live sales metrics & conversion rates</p>
              </div>
            </a>
          </Interactive>
        </Animated>
      </Stagger>
    </div>
  );
}
