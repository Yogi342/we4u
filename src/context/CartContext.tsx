"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  Product,
  ShopifyCartItem,
  createShopifyCart,
  fetchShopifyCart,
  addLinesToShopifyCart,
  updateShopifyCartLine,
  removeShopifyCartLine,
  createShopifyCheckoutUrl,
} from "@/lib/shopify";

export interface CartItem {
  lineId?: string;
  merchandiseId?: string;
  product: Product;
  quantity: number;
  size: string;
}

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  subtotal: number;
  checkoutUrl: string | null;
  isSyncingCart: boolean;
  addToCart: (product: Product, quantity: number, size: string) => Promise<void>;
  removeFromCart: (index: number) => Promise<void>;
  updateQuantity: (index: number, quantity: number) => Promise<void>;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  getCheckoutUrl: () => Promise<string | null>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartId, setCartId] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSyncingCart, setIsSyncingCart] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // 1. Load persistent cart & sync with Shopify Storefront API on mount
  useEffect(() => {
    const initCart = async () => {
      try {
        const storedCartId = localStorage.getItem("we4u_shopify_cart_id");
        if (storedCartId) {
          setCartId(storedCartId);
          const shopifyCart = await fetchShopifyCart(storedCartId);
          if (shopifyCart && shopifyCart.lines.length > 0) {
            setCheckoutUrl(shopifyCart.checkoutUrl);
            setCartItems(
              shopifyCart.lines.map((l) => ({
                lineId: l.lineId,
                merchandiseId: l.merchandiseId,
                product: l.product,
                quantity: l.quantity,
                size: l.size,
              }))
            );
          } else if (!shopifyCart) {
            localStorage.removeItem("we4u_shopify_cart_id");
            setCartId(null);
          }
        } else {
          const storedLocal = localStorage.getItem("we4u-cart");
          if (storedLocal) {
            setCartItems(JSON.parse(storedLocal));
          }
        }
      } catch (e) {
        console.error("Failed to initialize Shopify cart:", e);
      } finally {
        setIsInitialized(true);
      }
    };

    initCart();
  }, []);

  // 2. Persist local fallback state
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem("we4u-cart", JSON.stringify(cartItems));
    }
  }, [cartItems, isInitialized]);

  // Helper to find merchandiseId (variant id) for a given product and size
  const getMerchandiseId = (product: Product, size: string): string => {
    if (product.variants && product.variants.length > 0) {
      const match = product.variants.find(
        (v) => v.title.toLowerCase() === size.toLowerCase()
      );
      if (match) return match.id;
      return product.variants[0].id;
    }
    return product.shopifyId || `gid://shopify/ProductVariant/${product.id}`;
  };

  const addToCart = async (product: Product, quantity: number, size: string) => {
    setIsSyncingCart(true);

    // Optimistic local update
    const merchandiseId = getMerchandiseId(product, size);
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.product.id === product.id && item.size === size
      );

      if (existingIdx > -1) {
        const copy = [...prev];
        copy[existingIdx].quantity += quantity;
        return copy;
      }

      return [...prev, { merchandiseId, product, quantity, size }];
    });

    try {
      if (cartId) {
        const updated = await addLinesToShopifyCart(cartId, [{ merchandiseId, quantity }]);
        if (updated) {
          setCheckoutUrl(updated.checkoutUrl);
        }
      } else {
        const newCart = await createShopifyCart([{ merchandiseId, quantity }]);
        if (newCart) {
          setCartId(newCart.id);
          setCheckoutUrl(newCart.checkoutUrl);
          localStorage.setItem("we4u_shopify_cart_id", newCart.id);
        }
      }
    } catch (err) {
      console.error("Shopify cart add error:", err);
    } finally {
      setIsSyncingCart(false);
    }
  };

  const removeFromCart = async (index: number) => {
    const targetItem = cartItems[index];
    if (!targetItem) return;

    setIsSyncingCart(true);
    setCartItems((prev) => prev.filter((_, i) => i !== index));

    try {
      if (cartId && targetItem.lineId) {
        const updated = await removeShopifyCartLine(cartId, [targetItem.lineId]);
        if (updated) setCheckoutUrl(updated.checkoutUrl);
      }
    } catch (err) {
      console.error("Shopify cart remove error:", err);
    } finally {
      setIsSyncingCart(false);
    }
  };

  const updateQuantity = async (index: number, quantity: number) => {
    if (quantity < 1) return;
    const targetItem = cartItems[index];
    if (!targetItem) return;

    setIsSyncingCart(true);
    setCartItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, quantity } : item))
    );

    try {
      if (cartId && targetItem.lineId) {
        const updated = await updateShopifyCartLine(cartId, [{ id: targetItem.lineId, quantity }]);
        if (updated) setCheckoutUrl(updated.checkoutUrl);
      }
    } catch (err) {
      console.error("Shopify cart update error:", err);
    } finally {
      setIsSyncingCart(false);
    }
  };

  const clearCart = () => {
    setCartItems([]);
    setCartId(null);
    setCheckoutUrl(null);
    localStorage.removeItem("we4u_shopify_cart_id");
    localStorage.removeItem("we4u-cart");
  };

  const getCheckoutUrl = async (): Promise<string | null> => {
    if (checkoutUrl) return checkoutUrl;

    const lines = cartItems.map((item) => ({
      merchandiseId: item.merchandiseId || getMerchandiseId(item.product, item.size),
      quantity: item.quantity,
    }));

    if (lines.length === 0) return null;
    const url = await createShopifyCheckoutUrl(lines);
    if (url) setCheckoutUrl(url);
    return url;
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        subtotal,
        checkoutUrl,
        isSyncingCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        getCheckoutUrl,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
