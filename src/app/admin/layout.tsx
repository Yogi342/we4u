"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  BarChart3, 
  ShoppingBag, 
  Package, 
  CreditCard, 
  FolderTree, 
  LogOut, 
  Store, 
  Lock,
  ChevronRight,
  Menu,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Animated } from "@/components/ui/Animated";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Products", href: "/admin/products", icon: Package },
    { name: "Orders", href: "/admin/orders", icon: ShoppingBag },
    { name: "Collections", href: "/admin/categories", icon: FolderTree },
    { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { name: "Payments", href: "/admin/payments", icon: CreditCard },
  ];

  return (
    <div className="min-h-screen bg-brand-bg flex">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-xs"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-brand-bg border-r border-brand-border flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-serif text-xl font-extrabold text-brand-dark tracking-wide">WE4U</span>
              <span className="text-[9px] font-sweet bg-brand-burgundy text-white px-2 py-0.5 rounded-xs tracking-widest font-bold">ADMIN</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-brand-dark hover:text-brand-burgundy transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-sm text-xs font-sweet tracking-wider transition-all duration-150 ${
                    isActive
                      ? "bg-brand-burgundy text-white font-bold shadow-xs"
                      : "text-brand-dark hover:bg-brand-border/40 hover:text-brand-burgundy"
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-6 border-t border-brand-border flex flex-col gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-sweet text-brand-muted-dark hover:text-brand-burgundy transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>VIEW LIVE WEBSITE</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-brand-bg border-b border-brand-border px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 text-brand-dark hover:text-brand-burgundy transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-sweet tracking-widest text-brand-muted-dark uppercase">
              {pathname === "/admin" ? "DASHBOARD" : pathname.replace("/admin/", "").toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://admin.shopify.com/store/zze0ac-fj"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-brand-burgundy text-white font-sweet text-[10px] tracking-widest py-2 px-4 rounded-sm hover:bg-brand-burgundy/90 transition-colors shadow-xs"
            >
              OPEN SHOPIFY ADMIN
            </a>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
