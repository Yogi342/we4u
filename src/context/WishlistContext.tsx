"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase/client";

interface WishlistContextType {
  wishlistItems: string[]; // List of product IDs
  toggleWishlist: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  isLoadingWishlist: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState<string[]>([]);
  const [isLoadingWishlist, setIsLoadingWishlist] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // 1. Initial Load: Load local wishlist or database wishlist
  useEffect(() => {
    const loadWishlist = async () => {
      setIsLoadingWishlist(true);
      if (user) {
        try {
          const { data, error } = await supabase
            .from("wishlist")
            .select("product_id")
            .eq("user_id", user.id);

          if (error) throw error;
          setWishlistItems((data || []).map((item: any) => item.product_id));
        } catch (e) {
          console.error("Error loading DB wishlist:", e);
        }
      } else {
        const stored = localStorage.getItem("we4u-wishlist");
        if (stored) {
          try {
            setWishlistItems(JSON.parse(stored));
          } catch (e) {
            console.error("Error parsing local wishlist:", e);
          }
        }
      }
      setIsLoadingWishlist(false);
      setIsInitialized(true);
    };

    loadWishlist();
  }, [user]);

  // 2. Sync guest changes to localStorage
  useEffect(() => {
    if (isInitialized && !user) {
      localStorage.setItem("we4u-wishlist", JSON.stringify(wishlistItems));
    }
  }, [wishlistItems, user, isInitialized]);

  // 3. Sync local wishlist items to database upon login
  useEffect(() => {
    if (user && isInitialized) {
      const syncLocalWishlist = async () => {
        const stored = localStorage.getItem("we4u-wishlist");
        if (stored) {
          try {
            const localIds: string[] = JSON.parse(stored);
            if (localIds.length > 0) {
              // Get current DB wishlist to filter out duplicates
              const { data: dbItems } = await supabase
                .from("wishlist")
                .select("product_id")
                .eq("user_id", user.id);

              const dbIds = (dbItems || []).map((item: any) => item.product_id);
              const newIds = localIds.filter(id => !dbIds.includes(id));

              if (newIds.length > 0) {
                const inserts = newIds.map(id => ({
                  user_id: user.id,
                  product_id: id,
                }));
                await supabase.from("wishlist").insert(inserts);
              }
              // Clear local wishlist after sync
              localStorage.removeItem("we4u-wishlist");
              // Refresh state
              const { data: updatedDb } = await supabase
                .from("wishlist")
                .select("product_id")
                .eq("user_id", user.id);
              setWishlistItems((updatedDb || []).map((item: any) => item.product_id));
            }
          } catch (e) {
            console.error("Error syncing local wishlist to DB:", e);
          }
        }
      };
      syncLocalWishlist();
    }
  }, [user, isInitialized]);

  const toggleWishlist = async (productId: string) => {
    const exists = wishlistItems.includes(productId);
    
    if (user) {
      try {
        if (exists) {
          const { error } = await supabase
            .from("wishlist")
            .delete()
            .eq("user_id", user.id)
            .eq("product_id", productId);
          if (error) throw error;
          setWishlistItems(prev => prev.filter(id => id !== productId));
        } else {
          const { error } = await supabase
            .from("wishlist")
            .insert({ user_id: user.id, product_id: productId });
          if (error) throw error;
          setWishlistItems(prev => [...prev, productId]);
        }
      } catch (e) {
        console.error("Error toggling DB wishlist item:", e);
      }
    } else {
      if (exists) {
        setWishlistItems(prev => prev.filter(id => id !== productId));
      } else {
        setWishlistItems(prev => [...prev, productId]);
      }
    }
  };

  const isInWishlist = (productId: string) => wishlistItems.includes(productId);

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
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
