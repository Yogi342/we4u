"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, Heart, User, ShoppingBag, Menu, X, ChevronDown } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { motion, AnimatePresence } from "framer-motion";

export default function Header() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const router = useRouter();

  const { user } = useAuth();
  const { cartCount, setIsCartOpen } = useCart();
  const { currency, symbol, setCurrency } = useCurrency();

  const categories = [
    {
      name: "Home",
      slug: "",
      subcategories: [
        { name: "New in", href: "/collections?filter=new" },
        { name: "Trending Now", href: "/collections?filter=trending" },
        { name: "Best Sellers", href: "/collections?filter=best-sellers" },
        { name: "Sale", href: "/sale" },
        { name: "Our Story", href: "/about" }
      ],
    },
    {
      name: "New Arrivals",
      slug: "collections",
      subcategories: [
        { name: "Just Dropped", href: "/collections?filter=just-dropped" },
        { name: "This Week", href: "/collections?filter=this-week" }
      ],
    },
    {
      name: "Dresses",
      slug: "dresses",
      subcategories: [
        { name: "Mini Dresses", href: "/dresses?type=mini" },
        { name: "Midi Dresses", href: "/dresses?type=midi" },
        { name: "Maxi Dresses", href: "/dresses?type=maxi" },
        { name: "Casual Dresses", href: "/dresses?type=casual" },
        { name: "Vacation Dresses", href: "/dresses?type=vacation" },
        { name: "Summer Dresses", href: "/dresses?type=summer" },
        { name: "Floral Dresses", href: "/dresses?type=floral" }
      ],
    },
    {
      name: "Tops",
      slug: "tops",
      subcategories: [
        { name: "Crop Tops", href: "/tops?type=crop" },
        { name: "Long Sleeve Tops", href: "/tops?type=long-sleeve" }
      ],
    },
    {
      name: "Bottoms",
      slug: "bottoms",
      subcategories: [
        { name: "Jeans", href: "/bottoms?type=jeans" },
        { name: "Leggings", href: "/bottoms?type=leggings" },
        { name: "Pants", href: "/bottoms?type=pants" }
      ],
    },
    {
      name: "Activewear",
      slug: "activewear",
      subcategories: [
        { name: "Gym Wear", href: "/activewear?type=gym" },
        { name: "Leggings", href: "/activewear?type=leggings" },
        { name: "Yoga Wear", href: "/activewear?type=yoga" }
      ],
    },
  ];

  const getInitials = (fullName?: string) => {
    if (!fullName) return "U";
    return fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="bg-brand-bg border-b border-brand-border sticky top-0 z-50 transition-all duration-300">
      {/* Utility / Primary Header Row */}
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
        
        {/* Left: Currency & Mobile Toggle */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden p-1 text-brand-dark hover:text-brand-burgundy transition-colors"
            aria-label="Open Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="hidden md:flex items-center gap-1.5 text-xs font-sweet text-brand-dark cursor-pointer hover:text-brand-burgundy transition-colors">
            <span onClick={() => setCurrency(currency === "USD" ? "INR" : "USD")}>
              {currency} ({symbol})
            </span>
            <ChevronDown className="w-3 h-3" />
          </div>
        </div>

        {/* Center: Brand Logo */}
        <div className="flex flex-col items-center">
          <Link href="/" className="flex flex-col items-center group">
            <span className="font-serif text-2xl md:text-3xl font-extrabold tracking-[0.15em] text-brand-dark group-hover:text-brand-burgundy transition-colors">
              WE4U
            </span>
            <span className="text-[9px] font-sweet tracking-[0.3em] text-brand-muted-dark opacity-80 mt-0.5">
              MADE FOR YOU
            </span>
          </Link>
        </div>

        {/* Right: Search, Wishlist, Account, Cart Icons */}
        <div className="flex items-center gap-3.5 md:gap-5 text-brand-dark">
          <button
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className="p-1 hover:text-brand-burgundy transition-colors"
            aria-label="Toggle Search"
          >
            <Search className="w-4.5 h-4.5" />
          </button>
          
          <Link href="/wishlist" className="p-1 hover:text-brand-burgundy transition-colors hidden sm:block" aria-label="Wishlist">
            <Heart className="w-4.5 h-4.5" />
          </Link>
          
          {user ? (
            <Link 
              href="/account" 
              className="hidden sm:flex items-center gap-1.5 text-[9px] font-sweet text-brand-dark hover:text-brand-burgundy transition-colors" 
              aria-label="Account Dashboard"
            >
              <span className="w-6 h-6 rounded-full bg-brand-burgundy/10 text-brand-burgundy flex items-center justify-center font-bold text-[9px] border border-brand-burgundy/20">
                {getInitials(user.user_metadata?.full_name)}
              </span>
              <span>ACCOUNT</span>
            </Link>
          ) : (
            <Link href="/login" className="p-1 hover:text-brand-burgundy transition-colors hidden sm:block" aria-label="Account Sign In">
              <User className="w-4.5 h-4.5" />
            </Link>
          )}
          
          <button 
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="p-1 hover:text-brand-burgundy transition-colors relative focus:outline-none focus:ring-1 focus:ring-brand-burgundy focus:ring-offset-2 rounded-xs cursor-pointer"
            aria-label="Cart"
          >
            <ShoppingBag className="w-4.5 h-4.5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-burgundy text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Primary Navigation Row (Desktop) */}
      <nav className="hidden md:block border-t border-brand-border bg-brand-bg">
        <div className="max-w-[1280px] mx-auto px-6 flex justify-center">
          <ul className="flex items-center gap-8 py-3.5">
            {categories.map((cat) => (
              <li 
                key={cat.name} 
                className="relative"
                onMouseEnter={() => setHoveredCategory(cat.name)}
                onMouseLeave={() => setHoveredCategory(null)}
              >
                <Link
                  href={cat.slug ? `/${cat.slug}` : "/"}
                  className="text-[11px] font-sweet tracking-widest hover:text-brand-burgundy transition-colors pb-3.5 flex items-center gap-1 text-brand-dark relative"
                >
                  {cat.name}
                  {cat.subcategories.length > 0 && <ChevronDown className="w-3 h-3 opacity-60" />}
                  
                  {/* Sliding Hover Underline (Resonance) */}
                  {hoveredCategory === cat.name && (
                    <motion.div
                      layoutId="activeNavUnderline"
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-brand-burgundy"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>

                {/* Mega Menu Dropdown */}
                <AnimatePresence>
                  {hoveredCategory === cat.name && cat.subcategories.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, x: "-50%" }}
                      animate={{ opacity: 1, y: 0, x: "-50%" }}
                      exit={{ opacity: 0, y: 8, x: "-50%" }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="absolute top-full left-1/2 w-[220px] bg-brand-bg border border-brand-border py-4 px-5 shadow-md z-50 mt-1 rounded-xs"
                    >
                      <div className="flex flex-col gap-2.5">
                        <h4 className="font-serif text-xs border-b border-brand-border pb-1.5 font-bold mb-1 text-brand-dark">
                          Shop {cat.name}
                        </h4>
                        {cat.subcategories.map((sub) => (
                          <Link
                            key={sub.name}
                            href={sub.href}
                            className="text-[11px] text-brand-muted-dark hover:text-brand-burgundy hover:translate-x-1 transition-all duration-150"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Floating Inline Search Bar */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="border-t border-brand-border bg-brand-bg py-3 px-4"
          >
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim()) {
                  router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
                  setIsSearchOpen(false);
                  setSearchQuery("");
                }
              }}
              className="max-w-[600px] mx-auto relative flex items-center"
            >
              <input
                type="text"
                placeholder="Search for dresses, tops, activewear..."
                className="w-full bg-brand-bg border border-brand-border rounded-sm py-2 pl-4 pr-10 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <button type="submit" className="absolute right-3 text-brand-dark hover:text-brand-burgundy transition-colors cursor-pointer" aria-label="Search">
                <Search className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 bg-black/30 backdrop-blur-xs"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            
            {/* Drawer content */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="relative w-4/5 max-w-[320px] bg-brand-bg h-full flex flex-col justify-between p-6 shadow-xl z-10"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-brand-border">
                  <span className="font-serif text-lg font-bold tracking-wider text-brand-dark">WE4U</span>
                  <button onClick={() => setIsMobileMenuOpen(false)} aria-label="Close Menu">
                    <X className="w-5 h-5 text-brand-dark" />
                  </button>
                </div>

                <ul className="flex flex-col gap-5 py-6">
                  {categories.map((cat) => (
                    <li key={cat.name} className="flex flex-col gap-2">
                      <Link
                        href={cat.slug ? `/${cat.slug}` : "/"}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="text-xs font-sweet tracking-widest text-brand-dark"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="border-t border-brand-border pt-6 flex flex-col gap-4">
                {user ? (
                  <Link href="/account" onClick={() => setIsMobileMenuOpen(false)} className="text-xs font-sweet text-brand-dark flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-brand-burgundy/10 text-brand-burgundy flex items-center justify-center font-bold text-[9px] border border-brand-burgundy/20">
                      {getInitials(user.user_metadata?.full_name)}
                    </span>
                    <span>Hello, {user.user_metadata?.full_name?.split(" ")[0] || "Customer"}</span>
                  </Link>
                ) : (
                  <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="text-xs font-sweet text-brand-dark">
                    Login / Register
                  </Link>
                )}
                
                {/* Mobile Currency Selector */}
                <div className="flex items-center gap-2 pt-2">
                  <button 
                    onClick={() => setCurrency("INR")}
                    className={`text-[10px] font-sweet px-3 py-1 rounded-sm border ${
                      currency === "INR" ? "bg-brand-burgundy text-white border-brand-burgundy" : "border-brand-border text-brand-dark"
                    }`}
                  >
                    INR (₹)
                  </button>
                  <button 
                    onClick={() => setCurrency("USD")}
                    className={`text-[10px] font-sweet px-3 py-1 rounded-sm border ${
                      currency === "USD" ? "bg-brand-burgundy text-white border-brand-burgundy" : "border-brand-border text-brand-dark"
                    }`}
                  >
                    USD ($)
                  </button>
                </div>

                <div className="text-[10px] text-brand-muted-dark opacity-60 font-sweet">
                  Support: support.we4u@gmail.com
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
