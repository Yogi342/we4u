"use client";

import Link from "next/link";
import { Heart, Trash2, ArrowLeft, ShoppingBag } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { useProducts } from "@/context/ProductsContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";

export default function WishlistPage() {
  const { wishlistItems, toggleWishlist, isLoadingWishlist } = useWishlist();
  const { formatPrice } = useCurrency();
  const { products } = useProducts();

  const wishlistedProducts = products.filter((prod) =>
    wishlistItems.includes(prod.id)
  );

  if (isLoadingWishlist) {
    return (
      <div className="bg-brand-bg min-h-screen flex items-center justify-center">
        <div className="text-center flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand-burgundy border-t-transparent rounded-full animate-spin" />
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-widest">LOADING WISHLIST...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6">
        
        {/* Navigation & Header */}
        <div className="mb-10">
          <Link href="/" className="flex items-center gap-1.5 text-[10px] font-sweet tracking-wider text-brand-dark hover:text-brand-burgundy transition-colors mb-4">
            <ArrowLeft className="w-3.5 h-3.5" /> BACK TO HOME
          </Link>
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">YOUR FAVORITES</span>
          <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1">Wishlist</h1>
          <p className="text-xs text-brand-muted-dark mt-0.5">
            {wishlistedProducts.length} {wishlistedProducts.length === 1 ? "item" : "items"} saved
          </p>
        </div>

        {/* Wishlist Content */}
        {wishlistedProducts.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-brand-border rounded-md bg-brand-bg flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 rounded-full bg-brand-border flex items-center justify-center text-brand-muted-dark opacity-60">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-sm font-bold text-brand-dark">Your wishlist is empty</h3>
              <p className="text-[11px] text-brand-muted-dark mt-1 max-w-[240px] leading-relaxed mx-auto">
                Keep track of items you love by clicking the heart icon on any product page.
              </p>
            </div>
            <Link href="/collections" className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3 px-8 rounded-sm transition-colors shadow-sm mt-2">
              DISCOVER STYLES
            </Link>
          </div>
        ) : (
          <Stagger staggerChildren={0.05} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 w-full">
            {wishlistedProducts.map((prod) => (
              <Animated animation="fadeUp" key={prod.id}>
                <Interactive hover="lift" tap={false} className="h-full">
                  <div className="group relative flex flex-col bg-brand-bg border border-brand-border rounded-md overflow-hidden h-full shadow-xs">
                    
                    {/* Image Link */}
                    <Link href={`/product/${prod.slug}`} className="relative aspect-[3/4] overflow-hidden bg-brand-border block">
                      <div 
                        className="absolute inset-0 bg-cover bg-center group-hover:scale-103 transition-transform duration-300"
                        style={{ backgroundImage: `url('${prod.images[0]}')` }}
                      />
                      
                      {/* Save label */}
                      <span className="absolute top-3 left-3 bg-brand-burgundy text-white text-[9px] font-sweet tracking-wider py-1 px-2.5 rounded-xs">
                        SAVE {Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)}%
                      </span>
                    </Link>

                    {/* Quick remove button */}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(prod.id)}
                      className="absolute top-3 right-3 bg-brand-bg/85 hover:bg-brand-bg text-brand-dark hover:text-brand-burgundy p-1.5 rounded-full shadow-sm transition-all duration-150 cursor-pointer"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    {/* Product Details */}
                    <div className="p-4 flex flex-col gap-1.5 flex-grow">
                      <span className="text-[9px] font-sweet text-brand-burgundy tracking-widest">{prod.category.toUpperCase()}</span>
                      
                      <Link href={`/product/${prod.slug}`} className="font-serif text-xs md:text-sm font-bold text-brand-dark hover:text-brand-burgundy transition-colors line-clamp-1">
                        {prod.name}
                      </Link>

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-brand-burgundy">{formatPrice(prod.price)}</span>
                          <span className="text-[10px] text-brand-muted-dark line-through">{formatPrice(prod.originalPrice)}</span>
                        </div>
                        
                        <Link 
                          href={`/product/${prod.slug}`}
                          className="flex items-center gap-1.5 text-[9px] font-sweet text-brand-burgundy underline font-bold tracking-wider hover:text-brand-burgundy/80"
                        >
                          SELECT SIZE
                        </Link>
                      </div>
                    </div>
                  </div>
                </Interactive>
              </Animated>
            ))}
          </Stagger>
        )}

      </div>
    </div>
  );
}
