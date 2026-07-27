"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, ShieldCheck, Truck, RefreshCw, Award, Headphones, Phone } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  const catalogLinks = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/collections" },
    { name: "Deals", href: "/sale" },
    { name: "New Arrivals", href: "/collections?filter=new" },
  ];

  const infoLinks = [
    { name: "About Us", href: "/about" },
    { name: "Shipping Policy", href: "/shipping" },
    { name: "FAQ", href: "/faq" },
    { name: "Contacts", href: "/contact" },
    { name: "Terms & Conditions", href: "/terms" },
    { name: "Refund and Returns Policy", href: "/returns" },
  ];

  const accountLinks = [
    { name: "My Account", href: "/account" },
    { name: "Track Order", href: "/account" },
    { name: "Cart", href: "/cart" },
    { name: "Returns", href: "/returns" },
    { name: "Sign up", href: "/register" },
  ];

  return (
    <footer className="bg-brand-bg border-t border-brand-border mt-auto">
      
      {/* 1. Trust Badges Strip (matching About Us Guarantee) */}
      <div className="border-b border-brand-border py-8 bg-brand-bg">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
          <div className="flex flex-col items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-burgundy" />
            <span className="text-[10px] font-sweet tracking-wider text-brand-dark">Secure Payments</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Truck className="w-5 h-5 text-brand-burgundy" />
            <span className="text-[10px] font-sweet tracking-wider text-brand-dark">Every Order Tracked</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <RefreshCw className="w-5 h-5 text-brand-burgundy" />
            <span className="text-[10px] font-sweet tracking-wider text-brand-dark">Hassle-Free Returns</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Award className="w-5 h-5 text-brand-burgundy" />
            <span className="text-[10px] font-sweet tracking-wider text-brand-dark">Quality Checked</span>
          </div>
          <div className="flex flex-col items-center gap-2 col-span-2 md:col-span-1">
            <Headphones className="w-5 h-5 text-brand-burgundy" />
            <span className="text-[10px] font-sweet tracking-wider text-brand-dark">Real Human Replies</span>
          </div>
        </div>
      </div>

      {/* 2. Main Footer Content */}
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-12 md:py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        
        {/* Column 1: Brand Info */}
        <div className="md:col-span-3 flex flex-col gap-4">
          <Link href="/" className="flex flex-col">
            <span className="font-serif text-xl font-bold tracking-widest text-brand-dark">WE4U</span>
            <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-muted-dark opacity-80 mt-0.5">MADE FOR YOU</span>
          </Link>
          <p className="text-xs text-brand-muted-dark leading-relaxed">
            Premium women&apos;s fashion for the modern woman. Discover our curated collection of dresses, tops, and co-ords.
          </p>
          <div className="flex items-center gap-4 mt-2">
            <a href="https://instagram.com/we4u.studio" target="_blank" rel="noopener noreferrer" className="text-brand-dark hover:text-brand-burgundy transition-colors" aria-label="Instagram">
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-brand-dark hover:text-brand-burgundy transition-colors" aria-label="Facebook">
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            <a href="https://wa.me/919328685342" target="_blank" rel="noopener noreferrer" className="text-brand-dark hover:text-brand-burgundy transition-colors" aria-label="WhatsApp">
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Column 2: Contacts block */}
        <div className="md:col-span-3 flex flex-col gap-3">
          <h3 className="text-[11px] font-sweet tracking-widest text-brand-dark mb-1 border-b border-brand-border pb-2">CONTACTS</h3>
          <div className="text-xs text-brand-muted-dark flex flex-col gap-2">
            <span className="font-bold text-brand-dark">United States</span>
            <a href="https://wa.me/919328685342" target="_blank" rel="noopener noreferrer" className="hover:text-brand-burgundy transition-colors">
              Chat with us on WhatsApp
            </a>
            <span className="italic opacity-85">We reply within 24 hours</span>
            <a href="mailto:support.we4u@gmail.com" className="hover:text-brand-burgundy font-semibold transition-colors mt-1">
              support.we4u@gmail.com
            </a>
          </div>
        </div>

        {/* Column 3: Catalog */}
        <div className="md:col-span-2">
          <h3 className="text-[11px] font-sweet tracking-widest text-brand-dark mb-4 border-b border-brand-border pb-2">CATALOG</h3>
          <ul className="flex flex-col gap-2.5">
            {catalogLinks.map((link) => (
              <li key={link.name}>
                <Link href={link.href} className="text-xs text-brand-muted-dark hover:text-brand-burgundy transition-colors">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Information */}
        <div className="md:col-span-2">
          <h3 className="text-[11px] font-sweet tracking-widest text-brand-dark mb-4 border-b border-brand-border pb-2">INFORMATION</h3>
          <ul className="flex flex-col gap-2.5">
            {infoLinks.map((link) => (
              <li key={link.name}>
                <Link href={link.href} className="text-xs text-brand-muted-dark hover:text-brand-burgundy transition-colors">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 5: Your Account */}
        <div className="md:col-span-2">
          <h3 className="text-[11px] font-sweet tracking-widest text-brand-dark mb-4 border-b border-brand-border pb-2">YOUR ACCOUNT</h3>
          <ul className="flex flex-col gap-2.5">
            {accountLinks.map((link) => (
              <li key={link.name}>
                <Link href={link.href} className="text-xs text-brand-muted-dark hover:text-brand-burgundy transition-colors">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* 3. Sub-footer (Copyright & Payments) */}
      <div className="border-t border-brand-border py-6 bg-brand-bg">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-[10px] text-brand-muted-dark font-sweet tracking-wide">
            <span>© 2026 We4u</span>
          </div>

          {/* Payment Badges (PayPal only per brand requirements) */}
          <div className="flex items-center gap-2">
            <img src="/assets/images/c07cc937-4f53-42b1-90b2-9191ffce2348.svg" alt="PayPal Secure Payments" className="h-5 opacity-90" />
          </div>
        </div>
      </div>

    </footer>
  );
}
