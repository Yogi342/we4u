"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";

export default function Home() {
  const { products, isLoadingProducts } = useProducts();
  const bestSellers = products;
  const { formatPrice } = useCurrency();

  useEffect(() => {
    console.log("🏠 [HOMEPAGE RENDER]: Number of fetched products:", products.length);
    console.log("🏠 [HOMEPAGE RENDER]: Number of rendered products:", bestSellers.length);
    console.log("🏠 [HOMEPAGE RENDER]: Product titles before rendering:", bestSellers.map((p) => p.name));
  }, [products, bestSellers]);

  // Category Banner Section - 5 tiles in this exact order
  const categoryBanners = [
    { name: "Dresses", slug: "dresses", image: "/assets/images/1cf9e9af9ec24fd7917430ef18bb435c-Max-Origin.webp.jpeg" },
    { name: "Tops", slug: "tops", image: "/assets/images/O1CN01qx3tCi1wubFlK0b5q__3267756368-0-cib.jpg.jpeg" },
    { name: "Jumpsuits & Rompers", slug: "jumpsuits", image: "/assets/images/O1CN01PmF6PI1zMCHTcTNQo__2217524266699-0-cib.jpg.jpeg" },
    { name: "Active Wear", slug: "activewear", image: "/assets/images/4a3febf5-71e5-48f8-8cda-b68867649bb8-Max.webp.jpeg" },
    { name: "Shorts", slug: "shorts", image: "/assets/images/ce836dec-41e8-4d5e-922f-8f831804fa6d-Max-Origin.webp.jpeg" },
  ];

  // Collections Grid - exactly 5 items
  const collections = [
    { name: "Skirts", slug: "skirts", image: "/assets/images/a6e30f501ee14653ad15782f44c49af4-Max-Origin.webp.jpeg" },
    { name: "Bottom Wear", slug: "bottoms", image: "/assets/images/O1CN01unMoE029iJdT4UsnF__2209469988101-0-cib.jpg.jpeg" },
    { name: "Top Wear", slug: "tops", image: "/assets/images/O1CN018tmuiO1wubEltlzPs__3267756368-0-cib.jpg.jpeg" },
    { name: "Co-ord Sets", slug: "co-ords", image: "/assets/images/O1CN01PmF6PI1zMCHTcTNQo__2217524266699-0-cib.jpg.jpeg" },
    { name: "Dresses", slug: "dresses", image: "/assets/images/O1CN01t9VoFv2GIOXeDoZJj__2206600168992-0-cib.jpg.jpeg" },
  ];

  return (
    <div className="flex flex-col w-full bg-brand-bg">
      
      {/* 1. Hero Section */}
      <section className="relative h-[80vh] min-h-[500px] flex items-center justify-center bg-brand-dark/10 overflow-hidden w-full">
        <div 
          className="absolute inset-0 bg-cover bg-center" 
          style={{ backgroundImage: "url('/assets/images/1cf9e9af9ec24fd7917430ef18bb435c-Max-Origin.webp.jpeg')" }}
        />
        <div className="absolute inset-0 bg-brand-dark/25" />

        <Stagger staggerChildren={0.15} delayChildren={0.1} className="relative z-10 w-full max-w-7xl mx-auto px-6 text-center text-white flex flex-col items-center gap-3">
          <Animated animation="fadeUp" as="span" className="text-[11px] font-sweet tracking-[0.3em]">NEW IN TOWN</Animated>
          <Animated animation="fadeUp" as="h1" className="font-serif text-5xl md:text-7xl font-extrabold max-w-3xl leading-tight">
            BEYOND <span className="font-serif italic font-light text-brand-bg block md:inline">Elegance</span>
          </Animated>
          <Animated animation="fadeUp" as="p" className="text-xs md:text-sm tracking-widest max-w-md opacity-95 font-sweet mt-1">
            Discover our latest collection
          </Animated>
          <Animated animation="fadeUp" className="mt-6">
            <Interactive tap={true} hover="scale">
              <Link 
                href="/collections" 
                className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3.5 px-10 rounded-sm transition-all duration-200 shadow-md flex items-center gap-2"
              >
                SHOP NOW →
              </Link>
            </Interactive>
          </Animated>
        </Stagger>
      </section>

      {/* 2. Best Sellers Grid (Live Shopify Products) */}
      <section className="border-t border-brand-border py-16 md:py-20 bg-brand-muted/10 w-full">
        <div className="w-full max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex flex-col sm:flex-row justify-between items-center mb-10 gap-4">
            <div className="text-center sm:text-left">
              <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">HIGHEST RATED</span>
              <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-brand-dark mt-1">The Best Sellers</h2>
            </div>
            <Link href="/collections" className="flex items-center gap-1 text-[10px] font-sweet tracking-wider text-brand-dark hover:text-brand-burgundy transition-colors">
              VIEW ALL ITEMS <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          
          {isLoadingProducts && bestSellers.length === 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 w-full">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="aspect-[3/4] bg-brand-border/40 animate-pulse rounded-md border border-brand-border" />
              ))}
            </div>
          ) : (
            <Stagger staggerChildren={0.06} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 w-full">
              {bestSellers.slice(0, 12).map((prod) => (
                <Animated animation="fadeUp" key={prod.id}>
                  <Interactive hover="lift" tap={false} className="h-full">
                    <div className="group relative flex flex-col bg-brand-bg border border-brand-border rounded-md overflow-hidden h-full shadow-xs">
                      <Link href={`/product/${prod.slug}`} className="relative aspect-[3/4] overflow-hidden bg-brand-border block">
                        <div 
                          className="absolute inset-0 bg-cover bg-center group-hover:scale-103 transition-transform duration-300"
                          style={{ backgroundImage: `url('${prod.images[0]}')` }}
                        />
                        {prod.originalPrice > prod.price && (
                          <span className="absolute top-3 left-3 bg-brand-burgundy text-white text-[9px] font-sweet tracking-wider py-1 px-2.5 rounded-xs font-bold shadow-xs">
                            SAVE {Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)}%
                          </span>
                        )}
                      </Link>
                      <div className="p-4 flex flex-col gap-1.5 flex-grow">
                        <span className="text-[9px] font-sweet text-brand-burgundy tracking-widest">{prod.category.toUpperCase()}</span>
                        <Link href={`/product/${prod.slug}`} className="font-serif text-xs md:text-sm font-bold text-brand-dark hover:text-brand-burgundy transition-colors line-clamp-1">
                          {prod.name}
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-semibold text-brand-burgundy">{formatPrice(prod.price)}</span>
                          {prod.originalPrice > prod.price && (
                            <span className="text-[10px] text-brand-muted-dark line-through">{formatPrice(prod.originalPrice)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Interactive>
                </Animated>
              ))}
            </Stagger>
          )}
        </div>
      </section>

      {/* 3. Category Banner Section ("For Wherever You're Going") */}
      <section className="w-full max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-20 border-t border-brand-border">
        <div className="text-center mb-10">
          <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">CURATED OCCASIONS</span>
          <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-brand-dark mt-1">For Wherever You&apos;re Going</h2>
        </div>
        <Stagger staggerChildren={0.06} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6 w-full">
          {categoryBanners.map((cat) => (
            <Animated animation="fadeUp" key={cat.name}>
              <Link href={`/${cat.slug}`} className="group flex flex-col gap-3">
                <Interactive hover="scale" tap={true}>
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md bg-brand-border border border-brand-border shadow-xs">
                    <div 
                      className="absolute inset-0 bg-cover bg-center group-hover:scale-103 transition-transform duration-500" 
                      style={{ backgroundImage: `url('${cat.image}')` }}
                    />
                    <div className="absolute inset-0 bg-brand-dark/5 group-hover:bg-brand-dark/15 transition-all duration-300" />
                  </div>
                  <div className="text-center mt-3">
                    <h3 className="font-serif text-xs md:text-sm font-bold text-brand-dark group-hover:text-brand-burgundy transition-colors">{cat.name}</h3>
                  </div>
                </Interactive>
              </Link>
            </Animated>
          ))}
        </Stagger>
      </section>

      {/* 4. Collections Grid (featured editions) */}
      <section className="w-full max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-20 border-t border-brand-border">
        <div className="text-center mb-10">
          <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">FEATURED EDITIONS</span>
          <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-brand-dark mt-1">Discover Collections</h2>
        </div>
        <Stagger staggerChildren={0.06} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6 w-full">
          {collections.map((col, idx) => (
            <Animated animation="fadeUp" key={idx}>
              <Link href={`/${col.slug}`} className="group flex flex-col gap-3">
                <Interactive hover="scale" tap={true}>
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md bg-brand-border border border-brand-border shadow-xs">
                    <div 
                      className="absolute inset-0 bg-cover bg-center group-hover:scale-103 transition-transform duration-500" 
                      style={{ backgroundImage: `url('${col.image}')` }}
                    />
                    <div className="absolute inset-0 bg-brand-dark/5 group-hover:bg-brand-dark/15 transition-all duration-300" />
                  </div>
                  <div className="text-center mt-3">
                    <h3 className="font-serif text-xs md:text-sm font-bold text-brand-dark group-hover:text-brand-burgundy transition-colors">{col.name}</h3>
                  </div>
                </Interactive>
              </Link>
            </Animated>
          ))}
        </Stagger>
      </section>

      {/* 5. Newsletter Subscription Block */}
      <section className="w-full max-w-7xl mx-auto px-4 md:px-6 py-16 md:py-20 text-center flex flex-col items-center border-t border-brand-border">
        <Animated animation="zoomIn" className="max-w-[500px] flex flex-col items-center gap-4 w-full">
          <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">JOIN THE WE4U CLUB</span>
          <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-brand-dark">Get 10% Off Your First Order</h2>
          <p className="text-xs text-brand-muted-dark leading-relaxed">
            Join the We4U Community — exclusive drops, new arrivals & styling inspiration straight to your inbox.
          </p>
          <form className="w-full flex items-center border border-brand-border rounded-sm overflow-hidden bg-brand-bg mt-3" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="Enter your email address"
              className="w-full bg-brand-bg py-3 px-4 text-xs text-brand-dark focus:outline-none"
              required
            />
            <button
              type="submit"
              className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3 px-6 transition-colors flex-shrink-0"
            >
              Claim My 10% Off
            </button>
          </form>
          <span className="text-[9px] text-brand-muted-dark opacity-60">We respect your privacy. Unsubscribe anytime.</span>
        </Animated>
      </section>

      {/* 6. Brand Storytelling & Mission Section (About Us summary) */}
      <section className="border-t border-brand-border py-16 md:py-24 bg-brand-muted/10 w-full">
        <div className="w-full max-w-[800px] mx-auto px-6 flex flex-col gap-10 text-center items-center">
          
          {/* Label 1: Our Story */}
          <Animated animation="fadeUp" className="flex flex-col items-center gap-2">
            <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">OUR STORY</span>
            <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-brand-dark max-w-xl">
              Vogue Is Here To Make Women Bold Out The Trend
            </h2>
            <p className="text-xs text-brand-muted-dark max-w-xl leading-relaxed mt-2">
              WE4U is built around the philosophy that premium, trending fashion shouldn&apos;t carry an inflated price tag. We source and inspect all of our cuts directly so you get pure luxury at prices that make sense.
            </p>
          </Animated>

          {/* Pull-quote */}
          <Animated animation="zoomIn" className="my-4 max-w-xl relative py-6 px-4 border-y border-brand-border/60 w-full">
            <p className="font-serif text-md md:text-xl italic leading-relaxed text-brand-dark">
              &ldquo;Fashion is not something that exists in dresses only. Fashion is in the sky, in the street, fashion has to do with ideas, the way we live, what is happening.&rdquo;
            </p>
          </Animated>

          {/* Label 2: Our Mission */}
          <Animated animation="fadeUp" className="flex flex-col items-center gap-2">
            <span className="text-[9px] font-sweet tracking-[0.25em] text-brand-burgundy">OUR MISSION</span>
            <h2 className="font-serif text-2xl font-extrabold text-brand-dark">
              Empowering Women Through Timeless Elegance
            </h2>
            <p className="text-xs text-brand-muted-dark max-w-xl leading-relaxed mt-2">
              We design and curate pieces that serve your confidence, ensuring every dress, top, and coordinate set feels comfortable and fits flawlessly.
            </p>
          </Animated>

        </div>
      </section>

      {/* 7. Stats Strip (Trust Badges) */}
      <section className="border-y border-brand-border bg-brand-bg py-6 w-full">
        <Stagger staggerChildren={0.08} className="w-full max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <Animated animation="fadeUp" className="flex flex-col gap-0.5">
            <span className="text-xl font-serif font-bold text-brand-burgundy">220+</span>
            <span className="text-[9px] font-sweet text-brand-muted-dark">Styles Curated</span>
          </Animated>
          <Animated animation="fadeUp" className="flex flex-col gap-0.5">
            <span className="text-xl font-serif font-bold text-brand-burgundy">₹4,000+</span>
            <span className="text-[9px] font-sweet text-brand-muted-dark">Free Shipping Over ₹4,000</span>
          </Animated>
          <Animated animation="fadeUp" className="flex flex-col gap-0.5">
            <span className="text-xl font-serif font-bold text-brand-burgundy">&lt;24hr</span>
            <span className="text-[9px] font-sweet text-brand-muted-dark">Support Response</span>
          </Animated>
          <Animated animation="fadeUp" className="flex flex-col gap-0.5">
            <span className="text-xl font-serif font-bold text-brand-burgundy">7 Days</span>
            <span className="text-[9px] font-sweet text-brand-muted-dark">Easy Returns Policy</span>
          </Animated>
        </Stagger>
      </section>

    </div>
  );
}
