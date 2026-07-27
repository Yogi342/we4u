"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabaseAdmin as supabase } from "@/lib/supabase/adminClient";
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
  
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [checkingRole, setCheckingRole] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // 1. Check initial active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      
      if (pathname === "/admin/login") {
        setIsLoading(false);
        setCheckingRole(false);
        return;
      }

      if (!currentUser) {
        router.push("/admin/login");
        setIsLoading(false);
        setCheckingRole(false);
        return;
      }

      // 2. Fetch and check role from database
      const checkRole = async () => {
        try {
          const { data, error } = await supabase
            .from("users")
            .select("role")
            .eq("id", currentUser.id)
            .single();

          if (error || !data || data.role !== "admin") {
            setIsAdmin(false);
          } else {
            setIsAdmin(true);
          }
        } catch (err) {
          console.error("Role verification failed:", err);
          setIsAdmin(false);
        } finally {
          setIsLoading(false);
          setCheckingRole(false);
        }
      };

      checkRole();
    });

    // 2. Listen for auth changes in real-time
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        
        if (pathname === "/admin/login") {
          setIsLoading(false);
          setCheckingRole(false);
          return;
        }

        if (!currentUser) {
          router.push("/admin/login");
          setIsLoading(false);
          setCheckingRole(false);
          return;
        }

        // Fetch and check role from database
        try {
          const { data, error } = await supabase
            .from("users")
            .select("role")
            .eq("id", currentUser.id)
            .single();

          if (error || !data || data.role !== "admin") {
            setIsAdmin(false);
          } else {
            setIsAdmin(true);
          }
        } catch (err) {
          console.error("Role verification failed on change:", err);
          setIsAdmin(false);
        } finally {
          setIsLoading(false);
          setCheckingRole(false);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [pathname, router]);

  const signOut = async () => {
    setIsLoading(true);
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    } finally {
      setUser(null);
      setIsAdmin(null);
      setIsLoading(false);
      setCheckingRole(false);
    }
  };

  const navigation = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { name: "Orders", href: "/admin/orders", icon: ShoppingBag },
    { name: "Products", href: "/admin/products", icon: Package },
    { name: "Payments", href: "/admin/payments", icon: CreditCard },
    { name: "Categories", href: "/admin/categories", icon: FolderTree },
  ];

  if (pathname === "/admin/login") {
    return <div className="min-h-screen bg-[#fffbf7] text-[#3e2724]">{children}</div>;
  }

  // Loading States
  if (isLoading || checkingRole) {
    return (
      <div className="min-h-screen bg-[#fffbf7] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-burgundy border-r-2"></div>
          <span className="text-[10px] font-sweet tracking-widest text-[#3e2724] opacity-75">AUTHENTICATING...</span>
        </div>
      </div>
    );
  }

  // Access Denied Screen
  if (isAdmin === false) {
    return (
      <div className="min-h-screen bg-[#fffbf7] flex items-center justify-center p-6 text-center">
        <Animated animation="scaleIn" className="max-w-[400px] w-full p-8 border border-brand-border rounded-md bg-[#fffbf7] shadow-sm flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-brand-burgundy/10 flex items-center justify-center text-brand-burgundy">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-extrabold text-[#3e2724]">Access Denied</h1>
            <p className="text-xs text-brand-muted-dark mt-2 leading-relaxed">
              Your account does not have administrator privileges. Please log in with a authorized administrator email.
            </p>
          </div>
          <div className="flex flex-col gap-2 w-full mt-4">
            <Link 
              href="/" 
              className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3 px-6 rounded-sm text-center font-bold"
            >
              GO TO STOREFRONT
            </Link>
            <button 
              onClick={() => signOut().then(() => router.push("/admin/login"))}
              className="border border-brand-border hover:bg-brand-border/10 text-[#3e2724] font-sweet text-[10px] tracking-widest py-3 px-6 rounded-sm text-center font-bold"
            >
              SIGN OUT / RELOGIN
            </button>
          </div>
        </Animated>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffbf7] flex text-[#3e2724]">
      
      {/* 1. Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-[240px] border-r border-brand-border bg-[#fffbf7] flex-shrink-0 z-20">
        <div className="h-16 flex items-center px-6 border-b border-brand-border justify-between">
          <Link href="/admin" className="flex flex-col">
            <span className="font-serif text-lg font-bold tracking-widest text-[#3e2724]">WE4U ADMIN</span>
            <span className="text-[8px] font-sweet tracking-[0.25em] text-brand-muted-dark opacity-80">MANAGEMENT SUITE</span>
          </Link>
        </div>
        <nav className="flex-grow p-4 flex flex-col gap-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-sm text-xs font-sweet transition-all duration-200 relative ${
                  isActive 
                    ? "text-brand-burgundy font-bold bg-brand-burgundy/5" 
                    : "text-[#3e2724]/80 hover:text-[#3e2724] hover:bg-[#ebe5e1]/40"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-brand-burgundy" : "opacity-70"}`} />
                <span>{item.name.toUpperCase()}</span>
                {isActive && (
                  <motion.div 
                    layoutId="activeAdminNavIndicator"
                    className="absolute right-0 top-2 bottom-2 w-0.75 bg-brand-burgundy rounded-l-full"
                  />
                )}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-brand-border flex flex-col gap-2">
          <button 
            onClick={() => signOut().then(() => router.push("/admin/login"))}
            className="flex items-center gap-3 px-4 py-2.5 rounded-sm text-xs font-sweet text-brand-burgundy hover:bg-brand-burgundy/5 transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>LOGOUT</span>
          </button>
        </div>
      </aside>

      {/* 2. Mobile Drawer Navigation */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 md:hidden flex">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/30 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            {/* Sidebar drawer content */}
            <motion.aside 
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 240 }}
              className="relative w-[250px] bg-[#fffbf7] h-full flex flex-col shadow-xl border-r border-brand-border z-10 p-5 justify-between"
            >
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-serif text-md font-bold tracking-widest text-[#3e2724]">WE4U ADMIN</span>
                    <span className="text-[8px] font-sweet tracking-[0.25em] text-[#3e2724]/75">MANAGEMENT SUITE</span>
                  </div>
                  <button onClick={() => setSidebarOpen(false)} className="p-1">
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
                        className={`flex items-center gap-3 px-4 py-3 rounded-sm text-xs font-sweet transition-colors ${
                          isActive 
                            ? "text-brand-burgundy font-bold bg-brand-burgundy/5" 
                            : "text-[#3e2724]/80 hover:text-[#3e2724] hover:bg-[#ebe5e1]/40"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.name.toUpperCase()}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="flex flex-col gap-2 pt-4 border-t border-brand-border">
                <button 
                  onClick={() => signOut().then(() => router.push("/admin/login"))}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-sm text-xs font-sweet text-brand-burgundy hover:bg-brand-burgundy/5 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>LOGOUT</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="h-16 border-b border-brand-border bg-[#fffbf7] flex items-center justify-between px-4 md:px-8 flex-shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-1 text-[#3e2724]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 text-[10px] font-sweet tracking-wider opacity-60">
              <span>ADMIN PANEL</span>
              <ChevronRight className="w-3 h-3" />
              <span className="font-bold text-brand-burgundy">{pathname.split("/").pop()?.toUpperCase() || "DASHBOARD"}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="hidden sm:flex flex-col text-right">
              <span className="font-semibold text-[#3e2724]">{user?.email}</span>
              <span className="text-[8px] font-sweet text-brand-burgundy font-bold tracking-wider">ADMINISTRATOR</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-brand-burgundy/10 text-brand-burgundy border border-brand-burgundy/25 flex items-center justify-center font-bold font-sweet text-[10px]">
              {(user?.email || "A").substring(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content Viewport */}
        <main className="flex-grow p-4 md:p-8 overflow-y-auto max-w-[1200px] w-full mx-auto">
          {children}
        </main>
      </div>

    </div>
  );
}
