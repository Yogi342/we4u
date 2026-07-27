"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingBag, SlidersHorizontal, X } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Product } from "@/lib/shopify";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  const resolvedParams = use(searchParams);
  const query = resolvedParams.q || "";
  const { formatPrice } = useCurrency();
  const { searchCatalog, isLoadingProducts } = useProducts();

  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(true);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    const runSearch = async () => {
      setIsSearching(true);
      if (!query.trim()) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }

      try {
        const results = await searchCatalog(query);
        setSearchResults(results);
      } catch (err) {
        console.error("Live search error:", err);
      } finally {
        setIsSearching(false);
      }
    };

    runSearch();
  }, [query, searchCatalog]);

  const availableSizes = ["XS", "S", "M", "L", "XL"];

  const handleSizeToggle = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  // Filter & Sort Results
  const filteredProducts = searchResults
    .filter((p) => p.price <= maxPrice)
    .filter((p) => {
      if (!onlyInStock) return true;
      return p.availableForSale ?? true;
    })
    .filter((p) => {
      if (selectedSizes.length === 0) return true;
      const productSizes = p.sizes || ["XS", "S", "M", "L", "XL"];
      return selectedSizes.some((size) => productSizes.includes(size));
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "bestselling") return (b.originalPrice - b.price) - (a.originalPrice - a.price);
      return 0;
    });

  if (isSearching || isLoadingProducts) {
    return (
      <div className="bg-brand-bg min-h-screen py-16 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-burgundy"></div>
      </div>
    );
  }

  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        
        {/* Header / Breadcrumb row */}
        <div className="mb-10">
          <Link href="/" className="flex items-center gap-1.5 text-[10px] font-sweet tracking-wider text-brand-dark hover:text-brand-burgundy transition-colors mb-4">
            <ArrowLeft className="w-3.5 h-3.5" /> BACK TO HOME
          </Link>
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">LIVE SHOPIFY SEARCH</span>
          <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1">
            {query ? `Results for "${query}"` : "Search Products"}
          </h1>
          <p className="text-xs text-brand-muted-dark mt-0.5">
            {filteredProducts.length} {filteredProducts.length === 1 ? "style" : "styles"} found
          </p>
        </div>

        {/* Toolbar Bar */}
        {searchResults.length > 0 && (
          <div className="flex justify-between items-center border-y border-brand-border py-3 mb-8">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="flex items-center gap-2 text-xs font-sweet tracking-wider text-brand-dark hover:text-brand-burgundy transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{isFilterOpen ? "HIDE FILTERS" : "FILTER STYLES"}</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-sweet text-brand-muted-dark tracking-wider hidden sm:inline">SORT BY:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-brand-bg border border-brand-border rounded-sm px-3 py-1.5 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy cursor-pointer font-sweet"
              >
                <option value="featured">Featured / Best Match</option>
                <option value="bestselling">Best Selling</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        )}

        {/* Collapsible Filter Panel */}
        {isFilterOpen && searchResults.length > 0 && (
          <Animated animation="fadeUp" className="bg-brand-bg border border-brand-border rounded-md p-6 mb-8 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Size Filter */}
              <div>
                <h4 className="text-[10px] font-sweet text-brand-dark tracking-widest font-bold mb-3 uppercase">SELECT SIZE</h4>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((size) => {
                    const isSelected = selectedSizes.includes(size);
                    return (
                      <button
                        key={size}
                        onClick={() => handleSizeToggle(size)}
                        className={`w-9 h-9 text-xs font-sweet rounded-sm border transition-colors flex items-center justify-center ${
                          isSelected
                            ? "bg-brand-burgundy text-white border-brand-burgundy"
                            : "bg-brand-bg text-brand-dark border-brand-border hover:border-brand-burgundy"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Filter */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-[10px] font-sweet text-brand-dark tracking-widest font-bold uppercase">MAX PRICE</h4>
                  <span className="text-xs font-bold text-brand-burgundy">{formatPrice(maxPrice)}</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="500"
                  step="10"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-brand-burgundy cursor-pointer"
                />
              </div>

              {/* Availability Filter */}
              <div>
                <h4 className="text-[10px] font-sweet text-brand-dark tracking-widest font-bold mb-3 uppercase">AVAILABILITY</h4>
                <label className="flex items-center gap-2 text-xs text-brand-dark cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyInStock}
                    onChange={(e) => setOnlyInStock(e.target.checked)}
                    className="accent-brand-burgundy w-4 h-4 rounded-xs"
                  />
                  <span>Show In-Stock Only</span>
                </label>
              </div>

            </div>
          </Animated>
        )}

        {/* Results Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-brand-border rounded-md bg-brand-bg flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 rounded-full bg-brand-border flex items-center justify-center text-brand-muted-dark opacity-60">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-sm font-bold text-brand-dark">No styles found</h3>
              <p className="text-[11px] text-brand-muted-dark mt-1 max-w-[240px] leading-relaxed mx-auto">
                We couldn&apos;t find any items matching your search query.
              </p>
            </div>
            <Link href="/collections" className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3 px-8 rounded-sm transition-colors shadow-sm mt-2">
              BROWSE ALL COLLECTIONS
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
                        className="w-full h-full bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                        style={{ backgroundImage: `url('${prod.images[0]}')` }}
                      />
                      {prod.originalPrice > prod.price && (
                        <span className="absolute top-2.5 left-2.5 bg-brand-burgundy text-white font-sweet text-[9px] px-2 py-0.5 rounded-xs tracking-wider font-bold shadow-xs">
                          SALE
                        </span>
                      )}
                    </Link>

                    <div className="p-4 flex flex-col justify-between flex-1">
                      <div>
                        <span className="text-[9px] font-sweet text-brand-muted-dark uppercase tracking-wider block mb-1">
                          {prod.category}
                        </span>
                        <Link href={`/product/${prod.slug}`}>
                          <h3 className="font-serif text-xs font-bold text-brand-dark group-hover:text-brand-burgundy transition-colors line-clamp-1">
                            {prod.name}
                          </h3>
                        </Link>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-brand-border/60 pt-2.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-brand-burgundy">
                            {formatPrice(prod.price)}
                          </span>
                          {prod.originalPrice > prod.price && (
                            <span className="text-[10px] text-brand-muted-dark line-through">
                              {formatPrice(prod.originalPrice)}
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] font-sweet text-brand-muted-dark uppercase">
                          {prod.availableForSale ? "IN STOCK" : "SOLD OUT"}
                        </span>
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
