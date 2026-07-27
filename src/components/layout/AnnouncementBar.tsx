"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

export default function AnnouncementBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="bg-brand-burgundy text-white text-[11px] font-sweet tracking-wider py-2 px-4 relative flex items-center justify-center transition-all duration-300">
      <div className="text-center font-semibold">
        FREE SHIPPING ON ORDERS $50+ | SHOP NOW
      </div>
      <button
        onClick={() => setIsVisible(false)}
        className="absolute right-4 hover:opacity-80 transition-opacity p-1"
        aria-label="Close Announcement"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
