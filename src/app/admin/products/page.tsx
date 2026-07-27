"use client";

import Link from "next/link";
import { ExternalLink, ShoppingBag, ShieldCheck } from "lucide-react";
import { Animated, Interactive } from "@/components/ui/Animated";

export default function AdminProducts() {
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <Animated animation="fadeUp" className="bg-brand-bg border border-brand-border rounded-md p-8 shadow-xs">
        <div className="flex items-center gap-3 text-brand-burgundy mb-4">
          <ShoppingBag className="w-8 h-8" />
          <h1 className="font-serif text-2xl font-bold text-brand-dark">Shopify Headless Product Management</h1>
        </div>
        
        <p className="text-xs text-brand-muted-dark leading-relaxed mb-6">
          Your product catalog, inventory, pricing, compare-at prices, variants, images, and descriptions are 100% managed inside your <strong>Shopify Admin</strong> (`zze0ac-fj.myshopify.com`).
        </p>

        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-sm mb-6 text-xs text-emerald-800 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>All product updates made in Shopify Admin sync live to your Next.js storefront instantly.</span>
        </div>

        <Interactive hover="scale" tap={true}>
          <a
            href="https://admin.shopify.com/store/zze0ac-fj/products"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3.5 px-8 rounded-sm shadow-xs transition-colors"
          >
            OPEN SHOPIFY PRODUCTS ADMIN <ExternalLink className="w-4 h-4" />
          </a>
        </Interactive>
      </Animated>
    </div>
  );
}
