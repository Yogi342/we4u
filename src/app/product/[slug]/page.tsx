"use client";

import { useState, use } from "react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { Heart, ChevronDown, ChevronUp, ShoppingBag, Check, ShieldCheck, Truck, Award, Star } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { motion, AnimatePresence } from "framer-motion";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ProductDetailPage({ params }: PageProps) {
  const { slug } = use(params);
  const { products } = useProducts();
  const product = products.find((p) => p.slug === slug);
  const { formatPrice } = useCurrency();
  const { user } = useAuth();
  const router = useRouter();

  if (!product) {
    notFound();
  }

  // Gallery state
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const { addToCart, setIsCartOpen } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const isProductInWishlist = isInWishlist(product.id);

  // Accordion tabs state
  const [openTabs, setOpenTabs] = useState({
    description: true,
    shipping: false,
    returns: false,
  });

  const toggleTab = (tab: "description" | "shipping" | "returns") => {
    setOpenTabs((prev) => ({ ...prev, [tab]: !prev[tab] }));
  };

  // Get related products (same category, excluding current product)
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const sizes = product.sizes || ["XS", "S", "M", "L", "XL"];

  const handleAddToBag = () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (!selectedSize) {
      alert("Please select a size first.");
      return;
    }
    
    // Add to Cart Context
    addToCart(product, quantity, selectedSize);
    setIsCartOpen(true);
    
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        
        {/* Breadcrumbs */}
        <div className="text-[10px] font-sweet tracking-widest text-brand-muted-dark/80 mb-8">
          <Link href="/" className="hover:text-brand-burgundy transition-colors">HOME</Link>
          <span className="mx-2">•</span>
          <Link href={`/${product.category}`} className="hover:text-brand-burgundy transition-colors">{product.category.toUpperCase()}</Link>
          <span className="mx-2">•</span>
          <span className="text-brand-burgundy">{product.name.toUpperCase()}</span>
        </div>

        {/* 2-Column Product Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16">
          
          {/* Left Column: Interactive Image Gallery */}
          <div className="lg:col-span-7 flex flex-col md:flex-row gap-4">
            {/* Thumbnails */}
            <Stagger staggerChildren={0.05} className="flex md:flex-col gap-2 order-2 md:order-1 overflow-x-auto md:overflow-x-visible w-full md:w-[80px] py-1 md:py-0">
              {product.images.map((img, idx) => (
                <Animated animation="fadeIn" key={idx}>
                  <Interactive hover="scale" tap={true}>
                    <button
                      onClick={() => setActiveImageIndex(idx)}
                      className="relative aspect-[3/4] w-[60px] md:w-full border border-brand-border hover:border-brand-burgundy/60 rounded-xs overflow-hidden flex-shrink-0 cursor-pointer"
                    >
                      <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url('${img}')` }} />
                      {activeImageIndex === idx && (
                        <motion.div
                          layoutId="activeThumbnailBorder"
                          className="absolute inset-0 border-2 border-brand-burgundy rounded-xs z-10 pointer-events-none"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                    </button>
                  </Interactive>
                </Animated>
              ))}
            </Stagger>

            {/* Main Stage Image */}
            <div className="flex-1 aspect-[3/4] bg-brand-border rounded-md overflow-hidden relative order-1 md:order-2">
              <AnimatePresence mode="popLayout">
                <motion.div 
                  key={activeImageIndex}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url('${product.images[activeImageIndex]}')` }}
                />
              </AnimatePresence>
              {product.price < product.originalPrice && (
                <span className="absolute top-4 left-4 bg-brand-burgundy text-white text-[10px] font-sweet tracking-wider py-1.5 px-3 rounded-xs shadow-sm z-10">
                  SAVE {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                </span>
              )}
            </div>
          </div>

          {/* Right Column: Information Panel */}
          <Animated animation="fadeUp" className="lg:col-span-5 flex flex-col gap-6">
            <div>
              <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.2em] font-semibold">{product.category.toUpperCase()}</span>
              <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1 leading-tight">{product.name}</h1>
              
              <div className="flex items-center gap-2 mt-2">
                <div className="flex text-amber-500 text-xs">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                </div>
                <span className="text-xs font-bold text-brand-dark">4.9</span>
                <span className="text-[10px] text-brand-muted-dark opacity-80">(128 verified customer reviews)</span>
              </div>

              <div className="flex items-center gap-3 mt-3">
                <span className="text-2xl font-bold text-brand-burgundy">{formatPrice(product.price)}</span>
                {product.price < product.originalPrice && (
                  <>
                    <span className="text-sm text-brand-muted-dark line-through">{formatPrice(product.originalPrice)}</span>
                    <span className="text-[10px] font-sweet tracking-wider text-brand-burgundy bg-brand-burgundy/10 py-1 px-2.5 rounded-xs font-bold">
                      ON SALE
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 text-[10px] font-sweet text-emerald-800 bg-emerald-50 border border-emerald-200/80 p-2.5 rounded-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-bold">IN STOCK — Ready to ship in 24 hours (Tracked Express)</span>
            </div>

            <p className="text-xs text-brand-muted-dark leading-relaxed">
              {product.description}
            </p>

            {/* Size Selector */}
            <div className="border-t border-brand-border pt-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-sweet text-brand-dark tracking-wider">SELECT SIZE:</span>
                <button className="text-[9px] font-sweet text-brand-burgundy underline hover:text-brand-burgundy/80">SIZE CHART</button>
              </div>
              <div className="flex gap-2">
                {sizes.map((size) => (
                  <Interactive key={size} hover="scale" tap={true}>
                    <button
                      onClick={() => setSelectedSize(size)}
                      className={`w-12 h-12 border rounded-sm flex items-center justify-center text-xs font-sweet transition-colors duration-150 ${
                        selectedSize === size
                          ? "bg-brand-burgundy border-brand-burgundy text-white font-bold"
                          : "border-brand-border hover:border-brand-burgundy text-brand-dark"
                      }`}
                    >
                      {size}
                    </button>
                  </Interactive>
                ))}
              </div>
            </div>

            {/* Quantity and CTA Actions */}
            <div className="border-t border-brand-border pt-6 flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-brand-border rounded-sm bg-brand-bg">
                  <button 
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-xs text-brand-dark hover:text-brand-burgundy transition-colors"
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-xs font-bold">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(q => q + 1)}
                    className="w-10 h-10 flex items-center justify-center text-xs text-brand-dark hover:text-brand-burgundy transition-colors"
                  >
                    +
                  </button>
                </div>
                
                <Interactive hover="scale" tap={true} className="flex-grow">
                  <button
                    onClick={handleAddToBag}
                    disabled={isAdded}
                    className={`w-full h-11 font-sweet text-[11px] tracking-widest rounded-sm transition-colors duration-200 shadow-sm flex items-center justify-center gap-2 ${
                      isAdded 
                        ? "bg-emerald-600 text-white font-bold" 
                        : "bg-brand-burgundy hover:bg-brand-burgundy/90 text-white"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" /> ADDED TO BAG
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" /> ADD TO BAG
                      </>
                    )}
                  </button>
                </Interactive>
              </div>

              <Interactive hover="scale" tap={true} className="w-full">
                <button 
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`w-full flex items-center justify-center gap-2 border rounded-sm h-11 text-xs transition-colors duration-150 ${
                    isProductInWishlist
                      ? "border-brand-burgundy bg-brand-burgundy/5 text-brand-burgundy"
                      : "border-brand-border hover:border-brand-burgundy text-brand-dark"
                  }`}
                >
                  <Heart className={`w-4.5 h-4.5 ${isProductInWishlist ? "fill-brand-burgundy" : ""}`} /> 
                  {isProductInWishlist ? "REMOVE FROM WISHLIST" : "ADD TO WISHLIST"}
                </button>
              </Interactive>

              {/* Trust Guarantees */}
              <div className="grid grid-cols-3 gap-2 border-t border-brand-border pt-5 text-center">
                <div className="flex flex-col items-center gap-1 p-2 bg-[#ebe5e1]/20 rounded-sm">
                  <ShieldCheck className="w-4 h-4 text-brand-burgundy" />
                  <span className="text-[8px] font-sweet font-bold text-brand-dark">SSL SECURE</span>
                  <span className="text-[7.5px] text-brand-muted-dark opacity-80">256-bit Encrypted</span>
                </div>
                <div className="flex flex-col items-center gap-1 p-2 bg-[#ebe5e1]/20 rounded-sm">
                  <Truck className="w-4 h-4 text-brand-burgundy" />
                  <span className="text-[8px] font-sweet font-bold text-brand-dark">EASY RETURNS</span>
                  <span className="text-[7.5px] text-brand-muted-dark opacity-80">30-Day Guarantee</span>
                </div>
                <div className="flex flex-col items-center gap-1 p-2 bg-[#ebe5e1]/20 rounded-sm">
                  <Award className="w-4 h-4 text-brand-burgundy" />
                  <span className="text-[8px] font-sweet font-bold text-brand-dark">AUTHENTIC</span>
                  <span className="text-[7.5px] text-brand-muted-dark opacity-80">100% Guaranteed</span>
                </div>
              </div>
            </div>

            {/* Info Accordion */}
            <div className="border-t border-brand-border pt-6 flex flex-col gap-3">
              <div className="border-b border-brand-border pb-3">
                <button 
                  onClick={() => toggleTab("description")} 
                  className="w-full flex justify-between items-center text-left py-1 text-[10px] font-sweet text-brand-dark"
                >
                  <span>PRODUCT DETAILS</span>
                  {openTabs.description ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                <AnimatePresence initial={false}>
                  {openTabs.description && (
                    <motion.div
                      initial="collapsed"
                      animate="open"
                      exit="collapsed"
                      variants={{
                        open: { opacity: 1, height: "auto", marginTop: 12 },
                        collapsed: { opacity: 0, height: 0, marginTop: 0 }
                      }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <ul className="list-disc pl-4 text-xs text-brand-muted-dark flex flex-col gap-1">
                        {product.details.map((detail, idx) => (
                          <li key={idx}>{detail}</li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="border-b border-brand-border pb-3">
                <button 
                  onClick={() => toggleTab("shipping")} 
                  className="w-full flex justify-between items-center text-left py-1 text-[10px] font-sweet text-brand-dark"
                >
                  <span>SHIPPING POLICY</span>
                  {openTabs.shipping ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                <AnimatePresence initial={false}>
                  {openTabs.shipping && (
                    <motion.div
                      initial="collapsed"
                      animate="open"
                      exit="collapsed"
                      variants={{
                        open: { opacity: 1, height: "auto", marginTop: 12 },
                        collapsed: { opacity: 0, height: 0, marginTop: 0 }
                      }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="text-xs text-brand-muted-dark leading-relaxed">
                        Ships from our international warehouses. US Standard shipping is free on orders $50+. Delivery ranges: India/UAE 7-14 business days, US 10-14 business days, Rest of World 10-18 business days.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="border-b border-brand-border pb-3">
                <button 
                  onClick={() => toggleTab("returns")} 
                  className="w-full flex justify-between items-center text-left py-1 text-[10px] font-sweet text-brand-dark"
                >
                  <span>RETURNS & REFUNDS</span>
                  {openTabs.returns ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                <AnimatePresence initial={false}>
                  {openTabs.returns && (
                    <motion.div
                      initial="collapsed"
                      animate="open"
                      exit="collapsed"
                      variants={{
                        open: { opacity: 1, height: "auto", marginTop: 12 },
                        collapsed: { opacity: 0, height: 0, marginTop: 0 }
                      }}
                      transition={{ duration: 0.2, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="text-xs text-brand-muted-dark leading-relaxed">
                        We accept returns within 7 days of delivery. Items must be in their original condition (unused, unworn, and tags attached). Final Sale items are excluded.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </Animated>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <section className="border-t border-brand-border mt-20 pt-16">
            <h2 className="font-serif text-2xl font-extrabold text-brand-dark mb-8 text-center sm:text-left">Related Products</h2>
            <Stagger staggerChildren={0.06} className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {relatedProducts.map((prod) => (
                <Animated animation="fadeUp" key={prod.id}>
                  <Interactive hover="lift" tap={false} className="h-full">
                    <div className="group relative flex flex-col bg-brand-bg border border-brand-border rounded-md overflow-hidden h-full shadow-xs">
                      <Link href={`/product/${prod.slug}`} className="relative aspect-[3/4] overflow-hidden bg-brand-border block">
                        <div 
                          className="absolute inset-0 bg-cover bg-center group-hover:scale-103 transition-transform duration-300"
                          style={{ backgroundImage: `url('${prod.images[0]}')` }}
                        />
                      </Link>
                      <div className="p-4 flex flex-col gap-1.5 flex-grow">
                        <span className="text-[9px] font-sweet text-brand-burgundy tracking-widest">{prod.category.toUpperCase()}</span>
                        <Link href={`/product/${prod.slug}`} className="font-serif text-xs md:text-sm font-bold text-brand-dark hover:text-brand-burgundy transition-colors line-clamp-1">
                          {prod.name}
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-semibold text-brand-burgundy">{formatPrice(prod.price)}</span>
                        </div>
                      </div>
                    </div>
                  </Interactive>
                </Animated>
              ))}
            </Stagger>
          </section>
        )}

      {/* Sticky Mobile Add to Cart Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#fffbf7] border-t border-brand-border p-3 shadow-lg flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-10 h-12 bg-brand-border rounded-xs overflow-hidden flex-shrink-0">
            <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url('${product.images[0]}')` }} />
          </div>
          <div className="flex flex-col truncate">
            <span className="font-bold text-xs text-brand-dark truncate">{product.name}</span>
            <span className="font-semibold text-xs text-brand-burgundy">{formatPrice(product.price)}</span>
          </div>
        </div>
        <button
          onClick={handleAddToBag}
          className="bg-brand-burgundy text-white font-sweet text-[10px] tracking-wider py-2.5 px-4 rounded-sm flex-shrink-0 font-bold"
        >
          {isAdded ? "ADDED" : "ADD TO BAG"}
        </button>
      </div>

      </div>
    </div>
  );
}
