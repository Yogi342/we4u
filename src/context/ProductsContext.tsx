"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { getProducts, Product } from "@/lib/supabase/queries/products";

interface ProductsContextType {
  products: Product[];
  isLoadingProducts: boolean;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  const mapUuidToId = (uuid: string) => {
    const suffix = uuid.split("-").pop() || "";
    const num = parseInt(suffix, 10);
    return `prod_${num}`;
  };

  useEffect(() => {
    // 1. Initial Load from Supabase DB
    const loadProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        console.error("Error loading products context:", err);
      } finally {
        setIsLoadingProducts(false);
      }
    };

    loadProducts();

    // 2. Realtime subscription to any updates on public.products table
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

  return (
    <ProductsContext.Provider value={{ products, isLoadingProducts }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (context === undefined) {
    throw new Error("useProducts must be used within a ProductsProvider");
  }
  return context;
}
