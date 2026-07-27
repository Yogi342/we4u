"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw, ArrowRight } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  return (
    <div className="bg-brand-bg min-h-[70vh] flex items-center justify-center py-16 px-4">
      <div className="max-w-[480px] w-full text-center flex flex-col items-center gap-5 border border-brand-border rounded-md p-8 bg-brand-bg shadow-sm">
        <AlertCircle className="w-12 h-12 text-brand-burgundy" />
        <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-bold uppercase">SOMETHING WENT WRONG</span>
        <h1 className="font-serif text-2xl font-extrabold text-brand-dark">Unexpected Application Error</h1>
        <p className="text-xs text-brand-muted-dark leading-relaxed">
          We encountered an issue loading this page. Our storefront is self-healing, please try refreshing or returning to the catalog.
        </p>
        <div className="w-full border-t border-brand-border pt-6 mt-2 flex flex-col gap-3">
          <button
            onClick={() => reset()}
            className="bg-brand-burgundy text-white text-[10px] font-sweet tracking-widest py-3.5 w-full rounded-sm hover:bg-brand-burgundy/90 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer font-bold"
          >
            <RefreshCw className="w-4 h-4" /> TRY AGAIN
          </button>
          <Link
            href="/"
            className="border border-brand-border hover:border-brand-burgundy text-brand-dark text-[10px] font-sweet tracking-widest py-3.5 w-full rounded-sm transition-all flex items-center justify-center gap-2"
          >
            RETURN TO STOREFRONT <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
