"use client";

import { useState, use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { useProducts } from "@/context/ProductsContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";

interface PageProps {
  params: Promise<{ category: string }>;
}

export default function CategoryPage({ params }: PageProps) {
  const { category } = use(params);
  const { formatPrice } = useCurrency();
  const { products } = useProducts();
  
  const validCategories = ["dresses", "tops", "bottoms", "activewear", "co-ords", "sale", "collections"];
  
  if (!validCategories.includes(category)) {
    notFound();
  }

  // Filter states (internally keeping maxPrice in USD/INR to match product array)
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [sortBy, setSortBy] = useState<string>("featured");

  // Get matching products
  const categoryProducts = products.filter((p) => {
    if (category === "collections") return true;
    if (category === "sale") return p.price < p.originalPrice;
    return p.category === category;
  });

  // Sizes logic (S, M, L, XL, etc.)
  const availableSizes = ["XS", "S", "M", "L", "XL"];

  const handleSizeToggle = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  // Filter & Sort Logic
  const filteredProducts = categoryProducts
    .filter((p) => p.price <= maxPrice)
    .filter((p) => {
      if (selectedSizes.length === 0) return true;
      const productSizes = p.sizes || ["XS", "S", "M", "L", "XL"];
      return selectedSizes.some((size) => productSizes.includes(size));
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "discount") return (b.originalPrice - b.price) - (a.originalPrice - a.price);
      return 0; // Default Featured
    });

  return (
    <div className="bg-brand-bg min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        
        {/* Breadcrumb & Category Title */}
        <div className="mb-8 text-center sm:text-left">
          <div className="text-[10px] font-sweet tracking-widest text-brand-muted-dark/80 mb-2">
            <Link href="/" className="hover:text-brand-burgundy transition-colors">HOME</Link>
            <span className="mx-2">•</span>
            <span className="text-brand-burgundy">{category.toUpperCase()}</span>
          </div>
          <h1 className="font-serif text-3xl md:text-4xl font-extrabold text-brand-dark capitalize">
            {category === "co-ords" ? "Co-ord Sets" : category}
          </h1>
          <p className="text-xs text-brand-muted-dark mt-1">
            Showing {filteredProducts.length} results of premium selected fashion items
          </p>
        </div>

        {/* Toolbar (Filters & Sorting Toggles) */}
        <div className="border-y border-brand-border py-4 mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-sweet text-brand-dark">
            <SlidersHorizontal className="w-4 h-4 text-brand-burgundy" />
            <span>FILTERS</span>
          </div>
          
          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-[10px] font-sweet text-brand-muted-dark">SORT BY:</label>
              <select
                id="sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-brand-bg border border-brand-border rounded-sm py-1.5 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount">Biggest Savings</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Grid: Sidebar + Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar Filters */}
          <aside className="lg:col-span-3 flex flex-col gap-8">
            {/* Price Filter */}
            <Animated animation="fadeIn" className="border border-brand-border rounded-md p-5 bg-brand-bg">
              <h3 className="font-serif text-xs font-bold text-brand-dark mb-4 border-b border-brand-border pb-2">PRICE LIMIT</h3>
              <div className="flex flex-col gap-2">
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-brand-burgundy"
                />
                <div className="flex justify-between text-[11px] font-sweet text-brand-muted-dark mt-1">
                  <span>{formatPrice(20)}</span>
                  <span className="font-bold text-brand-burgundy">Under {formatPrice(maxPrice)}</span>
                  <span>{formatPrice(100)}</span>
                </div>
              </div>
            </Animated>

            {/* Size Filter */}
            <Animated animation="fadeIn" delay={0.1} className="border border-brand-border rounded-md p-5 bg-brand-bg">
              <h3 className="font-serif text-xs font-bold text-brand-dark mb-4 border-b border-brand-border pb-2">SELECT SIZE</h3>
              <div className="flex flex-wrap gap-2.5">
                {availableSizes.map((size) => {
                  const isSelected = selectedSizes.includes(size);
                  return (
                    <button
                      key={size}
                      onClick={() => handleSizeToggle(size)}
                      className={`w-10 h-10 border rounded-sm flex items-center justify-center text-xs font-sweet transition-all duration-150 ${
                        isSelected
                          ? "bg-brand-burgundy border-brand-burgundy text-white font-bold"
                          : "border-brand-border hover:border-brand-burgundy text-brand-dark"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </Animated>
          </aside>

          {/* Right Product Grid */}
          <main className="lg:col-span-9 w-full">
            {/* Active Removable Filter Chips */}
            {(selectedSizes.length > 0 || maxPrice < 100) && (
              <div className="flex flex-wrap items-center gap-2 mb-6 p-3 border border-brand-border bg-brand-bg rounded-md">
                <span className="text-[9px] font-sweet text-brand-muted-dark uppercase tracking-wider font-semibold">Active Filters:</span>
                {selectedSizes.map(size => (
                  <button
                    key={size}
                    onClick={() => handleSizeToggle(size)}
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-brand-burgundy/10 text-brand-burgundy rounded-full text-[10px] font-sweet font-bold hover:bg-brand-burgundy/20 transition-colors"
                  >
                    <span>Size: {size}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
                {maxPrice < 100 && (
                  <button
                    onClick={() => setMaxPrice(100)}
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-brand-burgundy/10 text-brand-burgundy rounded-full text-[10px] font-sweet font-bold hover:bg-brand-burgundy/20 transition-colors"
                  >
                    <span>Under {formatPrice(maxPrice)}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                <button
                  onClick={() => { setSelectedSizes([]); setMaxPrice(100); }}
                  className="text-[9px] font-sweet text-brand-muted-dark underline hover:text-brand-burgundy ml-auto font-semibold"
                >
                  Clear All
                </button>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-brand-border rounded-md">
                <p className="text-sm text-brand-muted-dark">No products match your selected filters.</p>
                <button
                  onClick={() => { setSelectedSizes([]); setMaxPrice(100); }}
                  className="mt-3 text-xs font-sweet text-brand-burgundy underline hover:text-brand-burgundy/80"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <Stagger 
                staggerChildren={0.05} 
                key={`${selectedSizes.join(",")}-${maxPrice}-${sortBy}`}
                className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-6 w-full"
              >
                {filteredProducts.map((prod) => (
                  <Animated animation="fadeUp" key={prod.id}>
                    <Interactive hover="lift" tap={false} className="h-full">
                      <div className="group relative flex flex-col bg-brand-bg border border-brand-border rounded-md overflow-hidden h-full shadow-xs">
                        <Link href={`/product/${prod.slug}`} className="relative aspect-[3/4] overflow-hidden bg-brand-border block">
                          <div
                            className="absolute inset-0 bg-cover bg-center group-hover:scale-103 transition-transform duration-300"
                            style={{ backgroundImage: `url('${prod.images[0]}')` }}
                          />
                          {prod.price < prod.originalPrice && (
                            <span className="absolute top-3 left-3 bg-brand-burgundy text-white text-[9px] font-sweet tracking-wider py-1 px-2.5 rounded-xs">
                              SALE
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
                            {prod.price < prod.originalPrice && (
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
          </main>

        </div>

      </div>
    </div>
  );
}
