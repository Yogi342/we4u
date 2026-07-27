"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { getProducts, Product, searchProducts } from "@/lib/supabase/queries/products";
import { fetchShopifyCollections, ShopifyCollection, isShopifyConfigured } from "@/lib/shopify";

interface ProductsContextType {
  products: Product[];
  collections: ShopifyCollection[];
  isLoadingProducts: boolean;
  searchCatalog: (query: string) => Promise<Product[]>;
  refreshProducts: () => Promise<void>;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<ShopifyCollection[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  const mapUuidToId = (uuid: string) => {
    const suffix = uuid.split("-").pop() || "";
    const num = parseInt(suffix, 10);
    return `prod_${num}`;
  };

  const loadProducts = async () => {
    try {
      setIsLoadingProducts(true);
      const data = await getProducts();
      setProducts(data);

      if (isShopifyConfigured()) {
        const cols = await fetchShopifyCollections();
        setCollections(cols);
      }
    } catch (err) {
      console.error("Error loading products context:", err);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    loadProducts();

    // Realtime subscription to database updates (when not purely on Shopify)
    const channel = supabase
      .channel("realtime-products")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newProd = payload.new;
            const mapped = {
              id: mapUuidToId(newProd.id),
              name: newProd.name,
              slug: newProd.slug,
              price: Number(newProd.price),
              originalPrice: Number(newProd.original_price),
              category: newProd.category,
              images: newProd.images,
              description: newProd.description,
              details: newProd.details,
            };
            setProducts((prev) => [...prev, mapped]);
          } else if (payload.eventType === "UPDATE") {
            const updatedProd = payload.new;
            setProducts((prev) =>
              prev.map((p) => {
                if (p.id === mapUuidToId(updatedProd.id)) {
                  return {
                    id: p.id,
                    name: updatedProd.name,
                    slug: updatedProd.slug,
                    price: Number(updatedProd.price),
                    originalPrice: Number(updatedProd.original_price),
                    category: updatedProd.category,
                    images: updatedProd.images,
                    description: updatedProd.description,
                    details: updatedProd.details,
                  };
                }
                return p;
              })
            );
          } else if (payload.eventType === "DELETE") {
            const deletedId = mapUuidToId(payload.old.id);
            setProducts((prev) => prev.filter((p) => p.id !== deletedId));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const searchCatalog = async (query: string): Promise<Product[]> => {
    return await searchProducts(query);
  };

  return (
    <ProductsContext.Provider
      value={{
        products,
        collections,
        isLoadingProducts,
        searchCatalog,
        refreshProducts: loadProducts,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error("useProducts must be used within a ProductsProvider");
  }
  return context;
}
