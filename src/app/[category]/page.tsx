"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SlidersHorizontal, X, ChevronDown, Check } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";

interface PageProps {
  params: Promise<{ category: string }>;
}

export default function CategoryPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const category = resolvedParams.category;
  const { formatPrice } = useCurrency();
  const { products, collections, isLoadingProducts } = useProducts();

  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Available size list
  const availableSizes = ["XS", "S", "M", "L", "XL"];

  // Filter matching products
  const categoryProducts = products.filter((p) => {
    if (category === "collections" || category === "all") return true;
    if (category === "sale") return p.price < p.originalPrice;

    const catLower = category.toLowerCase().replace(/-/g, "");
    const prodCatLower = p.category.toLowerCase().replace(/-/g, "");

    return (
      prodCatLower.includes(catLower) ||
      catLower.includes(prodCatLower) ||
      (p.collections && p.collections.some(c => {
        const cClean = c.toLowerCase().replace(/-/g, "");
        return cClean.includes(catLower) || catLower.includes(cClean);
      })) ||
      (p.tags && p.tags.some(t => {
        const tClean = t.toLowerCase().replace(/-/g, "");
        return tClean.includes(catLower) || catLower.includes(tClean);
      }))
    );
  });

  const handleSizeToggle = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  // Filter & Sort Logic
  const filteredProducts = categoryProducts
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
      return 0; // Default Featured / Newest
    });

  const paginatedProducts = filteredProducts.slice(0, visibleCount);

  const matchedCollection = collections.find((c) => c.handle.toLowerCase() === category.toLowerCase());
  const categoryTitle = matchedCollection
    ? matchedCollection.title
    : category.charAt(0).toUpperCase() + category.slice(1).replace(/-/g, " ");

  if (isLoadingProducts) {
    return (
      <div className="bg-brand-bg min-h-screen py-16 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-burgundy"></div>
      </div>
    );
  }

  return (
    <div className="bg-brand-bg min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        
        {/* Breadcrumb & Category Title */}
        <div className="mb-8 text-center sm:text-left">
          <div className="text-[10px] font-sweet tracking-widest text-brand-muted-dark/80 mb-2">
            <Link href="/" className="hover:text-brand-burgundy transition-colors">HOME</Link>
            <span className="mx-2">•</span>
            <span className="text-brand-burgundy font-bold uppercase">{categoryTitle}</span>
          </div>
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-brand-dark uppercase tracking-tight">
            {categoryTitle}
          </h1>
          <p className="text-xs text-brand-muted-dark mt-1">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? "style" : "styles"} from Shopify
          </p>
        </div>

        {/* Filter and Sort Toolbar Bar */}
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
              <option value="featured">Featured / Newest</option>
              <option value="bestselling">Best Selling</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Collapsible Filter Panel */}
        {isFilterOpen && (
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

            {/* Filter Clear */}
            {(selectedSizes.length > 0 || onlyInStock || maxPrice < 500) && (
              <div className="mt-6 pt-4 border-t border-brand-border flex justify-end">
                <button
                  onClick={() => {
                    setSelectedSizes([]);
                    setOnlyInStock(false);
                    setMaxPrice(500);
                  }}
                  className="text-[10px] font-sweet text-brand-burgundy hover:underline flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" /> RESET ALL FILTERS
                </button>
              </div>
            )}
          </Animated>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-brand-border rounded-md bg-brand-bg">
            <h3 className="font-serif text-base font-bold text-brand-dark mb-1">No products match your filters</h3>
            <p className="text-xs text-brand-muted-dark mb-4">Try clearing filters to see all available styles in this collection.</p>
            <button
              onClick={() => {
                setSelectedSizes([]);
                setOnlyInStock(false);
                setMaxPrice(500);
              }}
              className="bg-brand-burgundy text-white font-sweet text-[10px] tracking-widest py-2.5 px-6 rounded-sm hover:bg-brand-burgundy/90 transition-colors"
            >
              CLEAR FILTERS
            </button>
          </div>
        ) : (
          <>
            <Stagger staggerChildren={0.05} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {paginatedProducts.map((prod) => (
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

            {/* Pagination Load More */}
            {visibleCount < filteredProducts.length && (
              <div className="mt-12 text-center">
                <button
                  onClick={() => setVisibleCount((prev) => prev + 12)}
                  className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3 px-10 rounded-sm shadow-xs transition-colors"
                >
                  LOAD MORE STYLES ({filteredProducts.length - visibleCount} REMAINING)
                </button>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}
