"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  const resolvedParams = use(searchParams);
  const query = resolvedParams.q || "";
  const { formatPrice } = useCurrency();
  const { products } = useProducts();

  const filteredProducts = products.filter((prod) => {
    const term = query.toLowerCase();
    return (
      prod.name.toLowerCase().includes(term) ||
      prod.description.toLowerCase().includes(term) ||
      prod.category.toLowerCase().includes(term)
    );
  });

  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6">
        
        {/* Header / Breadcrumb row */}
        <div className="mb-10">
          <Link href="/" className="flex items-center gap-1.5 text-[10px] font-sweet tracking-wider text-brand-dark hover:text-brand-burgundy transition-colors mb-4">
            <ArrowLeft className="w-3.5 h-3.5" /> BACK TO HOME
          </Link>
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">SEARCH RESULTS</span>
          <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1">
            {query ? `Results for "${query}"` : "Search Products"}
          </h1>
          <p className="text-xs text-brand-muted-dark mt-0.5">
            {filteredProducts.length} {filteredProducts.length === 1 ? "style" : "styles"} found
          </p>
        </div>

        {/* Results Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-brand-border rounded-md bg-brand-bg flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 rounded-full bg-brand-border flex items-center justify-center text-brand-muted-dark opacity-60">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-sm font-bold text-brand-dark">No styles found</h3>
              <p className="text-[11px] text-brand-muted-dark mt-1 max-w-[240px] leading-relaxed mx-auto">
                We couldn&apos;t find any items matching your search. Try adjusting your terms or browse our categories.
              </p>
            </div>
            <Link href="/collections" className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3 px-8 rounded-sm transition-colors shadow-sm mt-2">
              BROWSE ALL ITEMS
            </Link>
          </div>
        ) : (
          <Stagger staggerChildren={0.05} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 w-full">
            {filteredProducts.map((prod) => (
              <Animated animation="fadeUp" key={prod.id}>
                <Interactive hover="lift" tap={false} className="h-full">
                  <div className="group relative flex flex-col bg-brand-bg border border-brand-border rounded-md overflow-hidden h-full shadow-xs">
                    <Link href={`/product/${prod.slug}`} className="relative aspect-[3/4] overflow-hidden bg-brand-border block">
                      <div 
                        className="absolute inset-0 bg-cover bg-center group-hover:scale-103 transition-transform duration-300"
                        style={{ backgroundImage: `url('${prod.images[0]}')` }}
                      />
                      <span className="absolute top-3 left-3 bg-brand-burgundy text-white text-[9px] font-sweet tracking-wider py-1 px-2.5 rounded-xs">
                        SAVE {Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)}%
                      </span>
                    </Link>
                    <div className="p-4 flex flex-col gap-1.5 flex-grow">
                      <span className="text-[9px] font-sweet text-brand-burgundy tracking-widest">{prod.category.toUpperCase()}</span>
                      <Link href={`/product/${prod.slug}`} className="font-serif text-xs md:text-sm font-bold text-brand-dark hover:text-brand-burgundy transition-colors line-clamp-1">
                        {prod.name}
                      </Link>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-semibold text-brand-burgundy">{formatPrice(prod.price)}</span>
                        <span className="text-[10px] text-brand-muted-dark line-through">{formatPrice(prod.originalPrice)}</span>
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
