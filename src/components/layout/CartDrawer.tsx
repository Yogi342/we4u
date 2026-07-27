"use client";

import { X, Trash2, Plus, Minus, ShoppingBag, ShieldCheck } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Interactive } from "@/components/ui/Animated";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createShopifyCheckoutUrl } from "@/lib/shopify";

export default function CartDrawer() {
  const router = useRouter();
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  const { cartItems, isCartOpen, setIsCartOpen, removeFromCart, updateQuantity } = useCart();
  const { currency, formatPrice } = useCurrency();
  const [isCreatingCheckout, setIsCreatingCheckout] = useState(false);

  const handleShopifyCheckout = async () => {
    try {
      setIsCreatingCheckout(true);
      const lines = cartItems.map((item) => ({
        merchandiseId: item.product.shopifyId || item.product.id,
        quantity: item.quantity,
      }));
      const checkoutUrl = await createShopifyCheckoutUrl(lines);
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
        return;
      }
    } catch (err) {
      console.error("Shopify checkout error:", err);
    } finally {
      setIsCreatingCheckout(false);
    }
    setIsCartOpen(false);
    router.push("/checkout");
  };

  const isINR = currency === "INR";
  const subtotal = cartItems.reduce((acc, item) => {
    const unitPrice = item.product.price * (isINR ? 83 : 1);
    return acc + unitPrice * item.quantity;
  }, 0);

  const displayFormatted = (val: number) => {
    if (isINR) {
      return `₹${Math.round(val).toLocaleString("en-IN")}`;
    }
    return `$${val.toFixed(2)}`;
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setIsCartOpen(false)}
          />

          {/* Drawer Body */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 240 }}
            className="relative w-full max-w-[440px] bg-brand-bg h-full shadow-2xl flex flex-col justify-between z-10"
          >
            {/* Header */}
            <div className="px-5 py-5 border-b border-brand-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-brand-burgundy" />
                <span className="font-serif text-sm font-extrabold text-brand-dark tracking-wide">
                  Your Bag ({cartItems.reduce((acc, item) => acc + item.quantity, 0)})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 hover:text-brand-burgundy transition-colors text-brand-dark"
                aria-label="Close Cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
              {cartItems.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center py-16">
                  <div className="w-12 h-12 rounded-full bg-brand-border flex items-center justify-center text-brand-muted-dark opacity-60">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-sm font-bold text-brand-dark">Your bag is empty</h3>
                    <p className="text-[11px] text-brand-muted-dark mt-1 max-w-[240px] leading-relaxed">
                      Add items from our premium collections to start customizing your look.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="mt-2 text-[10px] font-sweet tracking-widest text-brand-burgundy underline hover:text-brand-burgundy/80 font-bold"
                  >
                    CONTINUE SHOPPING
                  </button>
                </div>
              ) : (
                cartItems.map((item, idx) => {
                  const itemPrice = item.product.price * (isINR ? 83 : 1);
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      key={`${item.product.id}-${item.size}`}
                      className="flex gap-4 p-3 border border-brand-border rounded-sm bg-brand-bg relative group"
                    >
                      {/* Image */}
                      <div className="w-[70px] aspect-[3/4] rounded-xs overflow-hidden bg-brand-border flex-shrink-0">
                        <div
                          className="w-full h-full bg-cover bg-center"
                          style={{ backgroundImage: `url('${item.product.images[0]}')` }}
                        />
                      </div>

                      {/* Info & Quantity controls */}
                      <div className="flex-1 flex flex-col justify-between py-0.5">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <span className="font-bold text-xs text-brand-dark line-clamp-1">
                              {item.product.name}
                            </span>
                            <span className="font-bold text-xs text-brand-burgundy flex-shrink-0">
                              {displayFormatted(itemPrice * item.quantity)}
                            </span>
                          </div>
                          <span className="text-[10px] font-sweet text-brand-muted-dark block mt-0.5">
                            SIZE: {item.size}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-2.5">
                          {/* Quantity selector */}
                          <div className="flex items-center border border-brand-border rounded-xs">
                            <button
                              type="button"
                              onClick={() => updateQuantity(idx, item.quantity - 1)}
                              className="px-2 py-1 text-brand-muted-dark hover:text-brand-burgundy transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-semibold text-brand-dark min-w-[20px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(idx, item.quantity + 1)}
                              className="px-2 py-1 text-brand-muted-dark hover:text-brand-burgundy transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Delete icon */}
                          <button
                            type="button"
                            onClick={() => removeFromCart(idx)}
                            className="text-brand-muted-dark hover:text-brand-burgundy p-1.5 transition-colors"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Footer Summary (Sticky at bottom) */}
            {cartItems.length > 0 && (
              <div className="border-t border-brand-border p-5 bg-brand-bg flex flex-col gap-4">
                {/* Free Shipping Progress Tracker */}
                <div className="flex flex-col gap-1.5 bg-[#ebe5e1]/20 p-3 rounded-sm">
                  <div className="flex justify-between items-center text-[10px] font-semibold text-brand-dark">
                    <span>{subtotal >= (isINR ? 4000 : 50) ? "🎉 You qualify for FREE shipping!" : "Progress to Free Shipping"}</span>
                    <span className="font-bold text-brand-burgundy">
                      {subtotal >= (isINR ? 4000 : 50) 
                        ? "FREE" 
                        : displayFormatted((isINR ? 4000 : 50) - subtotal) + " left"
                      }
                    </span>
                  </div>
                  <div className="w-full bg-[#ebe5e1] rounded-full h-1.5 overflow-hidden">
                    <motion.div
                      className="bg-brand-burgundy h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((subtotal / (isINR ? 4000 : 50)) * 100, 100)}%` }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center text-xs font-bold text-brand-dark">
                    <span>Subtotal</span>
                    <span className="text-sm text-brand-burgundy font-extrabold">
                      {displayFormatted(subtotal)}
                    </span>
                  </div>
                  <span className="text-[9px] text-brand-muted-dark opacity-80 leading-normal">
                    Shipping & taxes calculated at checkout.
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <Interactive hover="scale" tap={true} className="w-full">
                    <button
                      onClick={handleShopifyCheckout}
                      disabled={isCreatingCheckout}
                      className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest h-11 w-full rounded-sm flex items-center justify-center shadow-sm transition-colors disabled:opacity-50"
                    >
                      {isCreatingCheckout ? "REDIRECTING TO SHOPIFY..." : "CHECKOUT WITH SHOPIFY"}
                    </button>
                  </Interactive>

                  <Link
                    href="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="text-[10px] font-sweet text-brand-dark tracking-widest hover:text-brand-burgundy transition-colors py-1 text-center"
                  >
                    OR FAST EXPRESS CHECKOUT
                  </Link>

                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="text-[9px] font-sweet text-brand-muted-dark tracking-widest hover:text-brand-burgundy transition-colors text-center"
                  >
                    CONTINUE SHOPPING
                  </button>
                </div>

                <div className="flex items-center gap-2 justify-center text-[9px] text-brand-muted-dark opacity-80 border-t border-brand-border/60 pt-3">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-burgundy" />
                  <span>Secure checkout process</span>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
