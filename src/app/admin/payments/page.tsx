"use client";

import { ExternalLink, CreditCard, ShieldCheck } from "lucide-react";
import { Animated, Interactive } from "@/components/ui/Animated";

export default function AdminPayments() {
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <Animated animation="fadeUp" className="bg-brand-bg border border-brand-border rounded-md p-8 shadow-xs">
        <div className="flex items-center gap-3 text-brand-burgundy mb-4">
          <CreditCard className="w-8 h-8" />
          <h1 className="font-serif text-2xl font-bold text-brand-dark">Shopify Payments & Payouts</h1>
        </div>
        
        <p className="text-xs text-brand-muted-dark leading-relaxed mb-6">
          Payment processing, payouts, gateway configurations, and transaction logs are managed directly inside <strong>Shopify Payments (`admin.shopify.com/settings/payments`)</strong>.
        </p>

        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-sm mb-6 text-xs text-emerald-800 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>Shopify Payments ensures PCI-DSS Level 1 secure encrypted checkout and payouts.</span>
        </div>

        <Interactive hover="scale" tap={true}>
          <a
            href="https://admin.shopify.com/store/zze0ac-fj/settings/payments"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3.5 px-8 rounded-sm shadow-xs transition-colors"
          >
            OPEN SHOPIFY PAYMENTS SETTINGS <ExternalLink className="w-4 h-4" />
          </a>
        </Interactive>
      </Animated>
    </div>
  );
}
