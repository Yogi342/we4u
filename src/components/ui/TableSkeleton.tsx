"use client";

import { motion } from "framer-motion";

interface TableSkeletonProps {
  rows?: number;
  cols?: number;
}

export function TableSkeleton({ rows = 5, cols = 5 }: TableSkeletonProps) {
  return (
    <div className="w-full border border-brand-border rounded-md bg-[#fffbf7] overflow-hidden">
      <div className="border-b border-brand-border bg-[#ebe5e1]/20 p-4 flex gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-3 bg-[#ebe5e1]/60 rounded-xs flex-1 animate-pulse" />
        ))}
      </div>
      <div className="divide-y divide-brand-border/60">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="p-4 flex gap-4 items-center">
            {Array.from({ length: cols }).map((_, c) => (
              <div key={c} className="h-3.5 bg-[#ebe5e1]/30 rounded-xs flex-1 animate-pulse" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function MetricSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="border border-brand-border rounded-md p-5 bg-[#fffbf7] flex flex-col gap-3">
          <div className="h-3 w-16 bg-[#ebe5e1]/50 rounded-xs animate-pulse" />
          <div className="h-6 w-24 bg-[#ebe5e1]/60 rounded-xs animate-pulse" />
          <div className="h-3 w-28 bg-[#ebe5e1]/40 rounded-xs animate-pulse" />
        </div>
      ))}
    </div>
  );
}
