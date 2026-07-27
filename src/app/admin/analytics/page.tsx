"use client";

import { ExternalLink, BarChart3, ShieldCheck } from "lucide-react";
import { Animated, Interactive } from "@/components/ui/Animated";

export default function AdminAnalytics() {
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <Animated animation="fadeUp" className="bg-brand-bg border border-brand-border rounded-md p-8 shadow-xs">
        <div className="flex items-center gap-3 text-brand-burgundy mb-4">
          <BarChart3 className="w-8 h-8" />
          <h1 className="font-serif text-2xl font-bold text-brand-dark">Shopify Store Analytics & Reports</h1>
        </div>
        
        <p className="text-xs text-brand-muted-dark leading-relaxed mb-6">
          Real-time sales, order volume, customer analytics, conversion rates, and revenue metrics are tracked natively inside <strong>Shopify Admin Analytics (`admin.shopify.com/analytics`)</strong>.
        </p>

        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-sm mb-6 text-xs text-emerald-800 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>Shopify provides live conversion tracking, sales reports, and customer acquisition metrics.</span>
        </div>

        <Interactive hover="scale" tap={true}>
          <a
            href="https://admin.shopify.com/store/zze0ac-fj/analytics"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3.5 px-8 rounded-sm shadow-xs transition-colors"
          >
            OPEN SHOPIFY ANALYTICS <ExternalLink className="w-4 h-4" />
          </a>
        </Interactive>
      </Animated>
    </div>
  );
}
