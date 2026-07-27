"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  fetchShopifyProducts,
  fetchShopifyCollections,
  searchShopifyProducts,
  Product,
  ShopifyCollection,
} from "@/lib/shopify";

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

  const loadProducts = async () => {
    try {
      setIsLoadingProducts(true);
      const data = await fetchShopifyProducts();
      setProducts(data);
      const cols = await fetchShopifyCollections();
      setCollections(cols);
    } catch (err) {
      console.error("Error loading products from Shopify:", err);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const searchCatalog = async (query: string): Promise<Product[]> => {
    return await searchShopifyProducts(query);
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
