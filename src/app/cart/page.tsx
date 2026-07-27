"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { Animated, Interactive } from "@/components/ui/Animated";

import { createShopifyCheckoutUrl } from "@/lib/shopify";

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart } = useCart();
  const { currency, formatPrice } = useCurrency();
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [promoApplied, setPromoApplied] = useState(false);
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
    router.push("/checkout");
  };

  if (isLoading) {
    return (
      <div className="bg-brand-bg min-h-screen py-16 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-burgundy"></div>
      </div>
    );
  }

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.toUpperCase() === "WE4U10") {
      setDiscount(0.10); // 10% off
      setPromoApplied(true);
    } else {
      alert("Invalid code. Try WE4U10");
    }
  };

  const isINR = currency === "INR";
  
  // Calculate subtotal in active currency first to ensure nice integer rounding
  const subtotal = cartItems.reduce((acc, item) => {
    const unitPrice = item.product.price * (isINR ? 83 : 1);
    return acc + unitPrice * item.quantity;
  }, 0);

  const discountAmount = subtotal * discount;
  
  // Custom Indian shipping thresholds
  const freeShippingThreshold = isINR ? 4000 : 50;
  const flatShippingRate = isINR ? 350 : 5.99;
  
  const shipping = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : flatShippingRate;
  const total = subtotal - discountAmount + shipping;

  const displayFormatted = (val: number) => {
    if (isINR) {
      return `₹${Math.round(val).toLocaleString("en-IN")}`;
    }
    return `$${val.toFixed(2)}`;
  };

  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        
        <h1 className="font-serif text-3xl font-extrabold text-brand-dark mb-10 text-center sm:text-left">Your Bag</h1>

        {cartItems.length === 0 ? (
          <div className="text-center py-20 border border-brand-border rounded-md bg-brand-bg flex flex-col items-center gap-4">
            <ShoppingBag className="w-10 h-10 text-brand-burgundy animate-pulse" />
            <h2 className="font-serif text-lg font-bold text-brand-dark">Your bag is empty</h2>
            <p className="text-xs text-brand-muted-dark max-w-xs">
              Trendy, well-made pieces are waiting for you. Head back to the store to add items.
            </p>
            <Link 
              href="/collections" 
              className="bg-brand-burgundy text-white text-[10px] font-sweet tracking-widest py-3 px-8 rounded-sm hover:bg-brand-burgundy/90 transition-colors mt-2"
            >
              CONTINUE SHOPPING
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Left: Cart Line Items */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <AnimatePresence initial={false}>
                {cartItems.map((item, idx) => (
                  <motion.div 
                    key={`${item.product.id}-${item.size}-${idx}`} 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, padding: 0, margin: 0, border: "0px solid transparent", overflow: "hidden", transition: { duration: 0.25 } }}
                    className="flex gap-4 border border-brand-border rounded-md p-4 bg-brand-bg shadow-xs"
                  >
                    {/* Thumbnail */}
                    <Link href={`/product/${item.product.slug}`} className="w-[80px] sm:w-[100px] aspect-[3/4] rounded-sm overflow-hidden bg-brand-border flex-shrink-0">
                      <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url('${item.product.images[0]}')` }} />
                    </Link>

                    {/* Item Specs */}
                    <div className="flex-grow flex flex-col justify-between py-1">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <Link href={`/product/${item.product.slug}`} className="font-serif text-sm font-bold text-brand-dark hover:text-brand-burgundy transition-colors">
                            {item.product.name}
                          </Link>
                          <p className="text-[10px] font-sweet text-brand-muted-dark mt-1">SIZE: {item.size}</p>
                        </div>
                        <span className="text-xs font-semibold text-brand-burgundy">
                          {formatPrice(item.product.price * item.quantity)}
                        </span>
                      </div>

                      <div className="flex justify-between items-center mt-4">
                        {/* Quantity Selector */}
                        <div className="flex items-center border border-brand-border rounded-sm">
                          <button 
                            onClick={() => updateQuantity(idx, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center text-xs text-brand-dark hover:text-brand-burgundy transition-colors"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(idx, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center text-xs text-brand-dark hover:text-brand-burgundy transition-colors"
                          >
                            +
                          </button>
                        </div>

                        {/* Remove Button */}
                        <button 
                          onClick={() => removeFromCart(idx)}
                          className="text-brand-muted-dark hover:text-brand-burgundy transition-colors p-1"
                          aria-label="Remove Item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Right: Order Summary Panel */}
            <Animated animation="fadeUp" className="lg:col-span-4 flex flex-col gap-6">
              
              {/* Promo Code Form */}
              <div className="border border-brand-border rounded-md p-5 bg-brand-bg">
                <h3 className="font-serif text-xs font-bold text-brand-dark mb-4 border-b border-brand-border pb-2">PROMO CODE</h3>
                <form className="flex gap-2" onSubmit={handleApplyPromo}>
                  <input
                    type="text"
                    placeholder="Enter code (e.g. WE4U10)"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border rounded-sm py-2 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy uppercase"
                    disabled={promoApplied}
                  />
                  <Interactive hover="scale" tap={true} className="flex-shrink-0">
                    <button
                      type="submit"
                      className="bg-brand-dark hover:bg-brand-burgundy text-white font-sweet text-[10px] tracking-widest py-2 px-4 rounded-sm transition-colors h-full"
                      disabled={promoApplied}
                    >
                      APPLY
                    </button>
                  </Interactive>
                </form>
                {promoApplied && (
                  <p className="text-[10px] text-emerald-600 font-sweet mt-2">✓ 10% DISCOUNT CODE APPLIED</p>
                )}
              </div>

              {/* Summary calculations */}
              <div className="border border-brand-border rounded-md p-5 bg-brand-bg flex flex-col gap-4">
                <h3 className="font-serif text-xs font-bold text-brand-dark border-b border-brand-border pb-2">ORDER SUMMARY</h3>
                
                {/* Free Shipping Progress Tracker */}
                <div className="flex flex-col gap-1.5 bg-[#ebe5e1]/20 p-3 rounded-sm">
                  <div className="flex justify-between items-center text-[10px] font-semibold text-brand-dark">
                    <span>{subtotal >= freeShippingThreshold ? "🎉 You qualify for FREE shipping!" : "Progress to Free Shipping"}</span>
                    <span className="font-bold text-brand-burgundy">
                      {subtotal >= freeShippingThreshold 
                        ? "FREE" 
                        : displayFormatted(freeShippingThreshold - subtotal) + " left"
                      }
                    </span>
                  </div>
                  <div className="w-full bg-[#ebe5e1] rounded-full h-1.5 overflow-hidden">
                    <motion.div
                      className="bg-brand-burgundy h-full rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((subtotal / freeShippingThreshold) * 100, 100)}%` }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                  </div>
                </div>

                <div className="flex justify-between text-xs text-brand-muted-dark">
                  <span>Subtotal</span>
                  <span>{displayFormatted(subtotal)}</span>
                </div>
                
                {discountAmount > 0 && (
                  <div className="flex justify-between text-xs text-emerald-600">
                    <span>Discount (10%)</span>
                    <span>-{displayFormatted(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-xs text-brand-muted-dark">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? "FREE" : displayFormatted(shipping)}</span>
                </div>

                <div className="border-t border-brand-border pt-4 flex justify-between text-sm font-bold text-brand-dark">
                  <span>Total</span>
                  <span className="text-brand-burgundy font-extrabold">{displayFormatted(total)}</span>
                </div>

                <Interactive hover="scale" tap={true} className="w-full mt-2">
                  <button
                    onClick={handleShopifyCheckout}
                    disabled={isCreatingCheckout}
                    className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-4 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                  >
                    {isCreatingCheckout ? "REDIRECTING TO SHOPIFY..." : "CHECKOUT WITH SHOPIFY"} <ArrowRight className="w-4 h-4" />
                  </button>
                </Interactive>

                <Link
                  href="/checkout"
                  className="w-full text-center text-[10px] font-sweet text-brand-dark tracking-widest hover:text-brand-burgundy transition-colors py-2 block"
                >
                  OR FAST EXPRESS CHECKOUT
                </Link>

                <div className="flex items-center gap-2 justify-center text-[10px] text-brand-muted-dark opacity-80 mt-2">
                  <ShieldCheck className="w-4 h-4 text-brand-burgundy" />
                  <span>Secure 256-bit SSL encrypted checkout</span>
                </div>
              </div>

            </Animated>

          </div>
        )}

      </div>
    </div>
  );
}
