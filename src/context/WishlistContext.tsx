"use client";

import { createContext, useContext, useEffect, useState } from "react";

interface WishlistContextType {
  wishlistItems: string[]; // List of product IDs
  toggleWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  isLoadingWishlist: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [wishlistItems, setWishlistItems] = useState<string[]>([]);
  const [isLoadingWishlist, setIsLoadingWishlist] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("we4u-wishlist");
      if (stored) {
        setWishlistItems(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Error loading local wishlist:", e);
    } finally {
      setIsLoadingWishlist(false);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("we4u-wishlist", JSON.stringify(wishlistItems));
    } catch (e) {
      console.error("Error saving wishlist:", e);
    }
  }, [wishlistItems]);

  const toggleWishlist = async (productId: string) => {
    setWishlistItems((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      return [...prev, productId];
    });
  };

  const isInWishlist = (productId: string) => {
    return wishlistItems.includes(productId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        toggleWishlist,
        isInWishlist,
        isLoadingWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
