"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { Heart, ChevronDown, ChevronUp, ShoppingBag, Check, ShieldCheck, Truck, Award, Star } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { fetchShopifyProductBySlug, Product } from "@/lib/shopify";
import { motion, AnimatePresence } from "framer-motion";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ProductDetailPage({ params }: PageProps) {
  const { slug } = use(params);
  const { products, isLoadingProducts } = useProducts();
  const { formatPrice } = useCurrency();
  const { user } = useAuth();
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [isFetchingProduct, setIsFetchingProduct] = useState(true);

  // Gallery & selection states
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const { addToCart, setIsCartOpen } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  // Accordion tabs state
  const [openTabs, setOpenTabs] = useState({
    description: true,
    shipping: false,
    returns: false,
  });

  useEffect(() => {
    const loadSingleProduct = async () => {
      // Check in context cache first
      const foundInContext = products.find((p) => p.slug === slug);
      if (foundInContext) {
        setProduct(foundInContext);
        setIsFetchingProduct(false);
        return;
      }

      // Otherwise fetch directly from Shopify Storefront API
      try {
        const liveProd = await fetchShopifyProductBySlug(slug);
        setProduct(liveProd);
      } catch (err) {
        console.error("Error fetching single Shopify product:", err);
      } finally {
        setIsFetchingProduct(false);
      }
    };

    loadSingleProduct();
  }, [slug, products]);

  if (isFetchingProduct || (isLoadingProducts && !product)) {
    return (
      <div className="bg-brand-bg min-h-screen py-16 flex items-center justify-center">
        <div className="text-center flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand-burgundy border-t-transparent rounded-full animate-spin" />
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-widest font-bold">LOADING STYLES...</span>
        </div>
      </div>
    );
  }

  if (!product) {
    notFound();
  }

  const isProductInWishlist = isInWishlist(product.id);

  const toggleTab = (tab: "description" | "shipping" | "returns") => {
    setOpenTabs((prev) => ({ ...prev, [tab]: !prev[tab] }));
  };

  // Get related products (same category, excluding current product)
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const sizes = product.sizes || ["XS", "S", "M", "L", "XL"];

  const handleAddToBag = () => {
    if (!selectedSize) {
      alert("Please select a size first.");
      return;
    }

    addToCart(product, quantity, selectedSize);
    setIsAdded(true);
    setIsCartOpen(true);
    setTimeout(() => setIsAdded(false), 2500);
  };

  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        
        {/* Breadcrumbs */}
        <div className="text-[10px] font-sweet tracking-widest text-brand-muted-dark/80 mb-8 uppercase">
          <Link href="/" className="hover:text-brand-burgundy transition-colors">HOME</Link>
          <span className="mx-2">•</span>
          <Link href={`/${product.category}`} className="hover:text-brand-burgundy transition-colors">{product.category}</Link>
          <span className="mx-2">•</span>
          <span className="text-brand-burgundy font-bold">{product.name}</span>
        </div>

        {/* Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          
          {/* Gallery - 7 cols */}
          <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto max-h-[550px] scrollbar-none">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-20 aspect-[3/4] flex-shrink-0 border rounded-sm overflow-hidden bg-brand-border transition-all ${
                      activeImageIndex === idx ? "border-brand-burgundy ring-1 ring-brand-burgundy" : "border-brand-border opacity-70 hover:opacity-100"
                    }`}
                  >
                    <div 
                      className="w-full h-full bg-cover bg-center" 
                      style={{ backgroundImage: `url('${img}')` }}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Main Featured Image */}
            <div className="flex-1 relative aspect-[3/4] rounded-md overflow-hidden bg-brand-border border border-brand-border shadow-xs">
              <div 
                className="w-full h-full bg-cover bg-center transition-all duration-500" 
                style={{ backgroundImage: `url('${product.images[activeImageIndex] || product.images[0]}')` }}
              />
              {product.originalPrice > product.price && (
                <span className="absolute top-4 left-4 bg-brand-burgundy text-white font-sweet text-[10px] tracking-wider py-1 px-3 rounded-xs font-bold shadow-xs">
                  SAVE {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                </span>
              )}
            </div>
          </div>

          {/* Details & Actions - 5 cols */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div>
              <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-bold uppercase">{product.category}</span>
              <h1 className="font-serif text-2xl md:text-3xl font-extrabold text-brand-dark mt-1">{product.name}</h1>
              
              {/* Price & Rating */}
              <div className="flex items-center justify-between mt-3 pb-4 border-b border-brand-border">
                <div className="flex items-center gap-3">
                  <span className="text-xl font-extrabold text-brand-burgundy">{formatPrice(product.price)}</span>
                  {product.originalPrice > product.price && (
                    <span className="text-sm text-brand-muted-dark line-through">{formatPrice(product.originalPrice)}</span>
                  )}
                </div>
                <div className="flex items-center gap-1 text-amber-500 text-xs">
                  <Star className="w-3.5 h-3.5 fill-amber-500" />
                  <span className="font-bold text-brand-dark">4.9</span>
                  <span className="text-brand-muted-dark text-[10px]">(128 reviews)</span>
                </div>
              </div>
            </div>

            {/* Size Selector */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] font-sweet text-brand-dark tracking-wider font-bold">SELECT SIZE</label>
                <span className="text-[9px] font-sweet text-brand-burgundy underline cursor-pointer">SIZE GUIDE</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`h-11 min-w-11 px-3 text-xs font-sweet rounded-sm border transition-all ${
                      selectedSize === size
                        ? "bg-brand-burgundy text-white border-brand-burgundy font-bold shadow-xs"
                        : "bg-brand-bg text-brand-dark border-brand-border hover:border-brand-burgundy"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity and Actions */}
            <div className="flex flex-col gap-3 pt-2">
              <div className="flex gap-3">
                {/* Quantity Control */}
                <div className="flex items-center border border-brand-border rounded-sm h-12 bg-brand-bg">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3.5 h-full text-brand-dark hover:text-brand-burgundy transition-colors text-xs font-bold"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-sweet font-bold text-brand-dark min-w-8 text-center">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3.5 h-full text-brand-dark hover:text-brand-burgundy transition-colors text-xs font-bold"
                  >
                    +
                  </button>
                </div>

                {/* Add To Cart */}
                <Interactive hover="scale" tap={true} className="flex-1">
                  <button
                    onClick={handleAddToBag}
                    className={`w-full h-12 rounded-sm font-sweet text-[10px] tracking-widest flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer font-bold ${
                      isAdded 
                        ? "bg-emerald-700 text-white" 
                        : "bg-brand-burgundy hover:bg-brand-burgundy/90 text-white"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" /> ADDED TO BAG
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" /> ADD TO BAG • {formatPrice(product.price * quantity)}
                      </>
                    )}
                  </button>
                </Interactive>

                {/* Wishlist Button */}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`w-12 h-12 border rounded-sm flex items-center justify-center transition-colors ${
                    isProductInWishlist 
                      ? "border-rose-300 bg-rose-50 text-rose-600" 
                      : "border-brand-border hover:border-brand-burgundy text-brand-dark"
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isProductInWishlist ? "fill-rose-600" : ""}`} />
                </button>
              </div>
            </div>

            {/* Guarantees Strip */}
            <div className="grid grid-cols-3 gap-2 border-y border-brand-border py-4 my-2 text-center">
              <div className="flex flex-col items-center gap-1">
                <Truck className="w-4 h-4 text-brand-burgundy" />
                <span className="text-[9px] font-sweet text-brand-dark">FREE US SHIPPING</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-brand-burgundy" />
                <span className="text-[9px] font-sweet text-brand-dark">SHOPIFY SECURE</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Award className="w-4 h-4 text-brand-burgundy" />
                <span className="text-[9px] font-sweet text-brand-dark">EASY RETURNS</span>
              </div>
            </div>

            {/* Accordions */}
            <div className="flex flex-col border-t border-brand-border">
              {/* Description */}
              <div className="border-b border-brand-border py-3.5">
                <button 
                  onClick={() => toggleTab("description")}
                  className="w-full flex justify-between items-center text-xs font-sweet font-bold text-brand-dark tracking-wider text-left"
                >
                  <span>PRODUCT DETAILS & DESCRIPTION</span>
                  {openTabs.description ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {openTabs.description && (
                  <div className="mt-3 text-xs text-brand-muted-dark leading-relaxed flex flex-col gap-2">
                    <p>{product.description}</p>
                    <ul className="list-disc pl-4 space-y-1 mt-1">
                      {product.details.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Shipping */}
              <div className="border-b border-brand-border py-3.5">
                <button 
                  onClick={() => toggleTab("shipping")}
                  className="w-full flex justify-between items-center text-xs font-sweet font-bold text-brand-dark tracking-wider text-left"
                >
                  <span>SHIPPING & DELIVERY</span>
                  {openTabs.shipping ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {openTabs.shipping && (
                  <div className="mt-3 text-xs text-brand-muted-dark leading-relaxed">
                    Standard delivery in 3-5 business days. Express shipping options available at Shopify web checkout.
                  </div>
                )}
              </div>

              {/* Returns */}
              <div className="border-b border-brand-border py-3.5">
                <button 
                  onClick={() => toggleTab("returns")}
                  className="w-full flex justify-between items-center text-xs font-sweet font-bold text-brand-dark tracking-wider text-left"
                >
                  <span>EASY 7-DAY RETURNS</span>
                  {openTabs.returns ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {openTabs.returns && (
                  <div className="mt-3 text-xs text-brand-muted-dark leading-relaxed">
                    Items can be returned within 7 days of delivery. Must be unworn with original tags attached.
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-16 border-t border-brand-border">
            <h2 className="font-serif text-2xl font-extrabold text-brand-dark mb-8 text-center sm:text-left">You May Also Like</h2>
            <Stagger staggerChildren={0.05} className="grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-6">
              {relatedProducts.map((rel) => (
                <Animated animation="fadeUp" key={rel.id}>
                  <Interactive hover="lift" tap={false} className="h-full">
                    <div className="group relative flex flex-col bg-brand-bg border border-brand-border rounded-md overflow-hidden h-full shadow-xs">
                      <Link href={`/product/${rel.slug}`} className="relative aspect-[3/4] overflow-hidden bg-brand-border block">
                        <div 
                          className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500" 
                          style={{ backgroundImage: `url('${rel.images[0]}')` }}
                        />
                      </Link>
                      <div className="p-4 flex flex-col justify-between flex-1">
                        <div>
                          <span className="text-[9px] font-sweet text-brand-muted-dark uppercase tracking-wider block mb-1">{rel.category}</span>
                          <Link href={`/product/${rel.slug}`}>
                            <h3 className="font-serif text-xs font-bold text-brand-dark group-hover:text-brand-burgundy transition-colors line-clamp-1">{rel.name}</h3>
                          </Link>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-brand-border/60 pt-2.5">
                          <span className="font-bold text-xs text-brand-burgundy">{formatPrice(rel.price)}</span>
                        </div>
                      </div>
                    </div>
                  </Interactive>
                </Animated>
              ))}
            </Stagger>
          </div>
        )}

      </div>
    </div>
  );
}
