"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, CheckCircle2, ArrowLeft, AlertCircle, Lock, Award } from "lucide-react";
import { PaypalLogo, RazorpayLogo, StripeLogo, CardNetworkBadges, UpiBadges } from "@/components/ui/PaymentLogos";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Interactive } from "@/components/ui/Animated";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "");

// StripeCardForm: inner form rendered inside <Elements> provider
function StripeCardForm({
  total,
  currency,
  onSuccess,
  onError,
}: {
  total: number;
  currency: string;
  onSuccess: (paymentIntentId: string) => void;
  onError: (msg: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState("");

  const handlePay = async () => {
    if (!stripe || !elements) return;
    setBusy(true);
    setLocalError("");

    try {
      // 1. Create PaymentIntent server-side
      const isINR = currency === "INR";
      const amountSmallestUnit = isINR ? Math.round(total * 100) : Math.round(total * 100);
      const stripeCurrency = isINR ? "inr" : currency.toLowerCase();

      const res = await fetch("/api/stripe/create-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amountSmallestUnit, currency: stripeCurrency }),
      });
      const { clientSecret, error: serverError } = await res.json();
      if (serverError || !clientSecret) throw new Error(serverError || "Failed to create payment intent");

      // 2. Confirm card payment
      const cardEl = elements.getElement(CardElement);
      if (!cardEl) throw new Error("Card element not found");

      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: cardEl },
      });

      if (stripeError) throw new Error(stripeError.message || "Card payment failed");
      if (paymentIntent?.status === "succeeded") {
        onSuccess(paymentIntent.id);
      } else {
        throw new Error("Payment not completed. Status: " + paymentIntent?.status);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Payment failed";
      setLocalError(msg);
      onError(msg);
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="border border-brand-border rounded-sm p-4 bg-brand-bg">
        <p className="text-[10px] font-sweet text-brand-muted-dark mb-3">CARD DETAILS</p>
        <CardElement
          options={{
            style: {
              base: {
                fontSize: "13px",
                color: "#2c2c2c",
                fontFamily: "inherit",
                "::placeholder": { color: "#9e9e9e" },
              },
              invalid: { color: "#a94c58" },
            },
          }}
        />
      </div>
      {localError && (
        <div className="flex items-start gap-2 text-[11px] text-brand-burgundy">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{localError}</span>
        </div>
      )}
      <Interactive hover="scale" tap={true} className="w-full">
        <button
          type="button"
          onClick={handlePay}
          disabled={busy || !stripe}
          className="w-full bg-[#635bff] hover:bg-[#5851e5] text-white font-sweet text-[11px] tracking-widest h-11 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {busy ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              PROCESSING...
            </span>
          ) : (
            `PAY WITH CARD`
          )}
        </button>
      </Interactive>
    </div>
  );
}

const stepVariants: Variants = {
  hidden: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 50 : -50,
  }),
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.35, ease: "easeOut" }
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -50 : 50,
    transition: { duration: 0.25, ease: "easeIn" }
  })
};

const ErrorSpan = ({ message }: { message?: string }) => (
  <AnimatePresence>
    {message && (
      <motion.span
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        className="text-[9px] text-brand-burgundy font-medium mt-1 block overflow-hidden"
      >
        {message}
      </motion.span>
    )}
  </AnimatePresence>
);

export default function CheckoutPage() {
  const { cartItems, clearCart } = useCart();
  const { user, isLoading } = useAuth();
  const { currency, formatPrice } = useCurrency();
  const router = useRouter();

  // Checkout states
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    postalCode: "",
    phone: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderReference, setOrderReference] = useState("");
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(0); // 1 = next, -1 = prev
  const [paymentGateway, setPaymentGateway] = useState<"razorpay" | "paypal" | "stripe">("razorpay");
  
  // Promo code state
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");

  const isINR = currency === "INR";

  // Auto-fill logged-in user details
  useEffect(() => {
    if (user) {
      const fullName = user.user_metadata?.full_name || user.user_metadata?.name || "";
      const nameParts = fullName.trim().split(" ");
      const first = nameParts[0] || "";
      const last = nameParts.slice(1).join(" ") || "";
      setFormData((prev) => ({
        ...prev,
        email: prev.email || user.email || "",
        firstName: prev.firstName || first,
        lastName: prev.lastName || last,
      }));
    }
  }, [user]);

  const subtotal = cartItems.reduce((acc, item) => {
    const unitPrice = item.product.price * (isINR ? 83 : 1);
    return acc + unitPrice * item.quantity;
  }, 0);

  const discountAmount = promoApplied ? subtotal * 0.10 : 0;
  const freeShippingThreshold = isINR ? 4000 : 50;
  const flatShippingRate = isINR ? 350 : 5.99;

  const netSubtotal = subtotal - discountAmount;
  const shipping = netSubtotal >= freeShippingThreshold ? 0 : flatShippingRate;
  const total = netSubtotal + shipping;

  const handleApplyPromo = () => {
    if (promoInput.trim().toUpperCase() === "WE4U10") {
      setPromoApplied(true);
      setPromoError("");
    } else {
      setPromoError("Invalid code. Use WE4U10 for 10% off.");
    }
  };

  const loadScript = (src: string): Promise<boolean> => {
    return new Promise((resolve) => {
      const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
      if (existing) {
        if ((window as any).Razorpay || (window as any).paypal) { resolve(true); return; }
        existing.addEventListener("load", () => resolve(true));
        existing.addEventListener("error", () => resolve(false));
        return;
      }
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
  };

  const finalizeOrder = async (gateway: string, paymentId: string) => {
    try {
      const response = await fetch("/api/orders/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user?.id || null,
          cartItems: cartItems.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
            size: item.size,
          })),
          promoApplied,
          promoCode: promoApplied ? "WE4U10" : "",
          currency,
          paymentGateway: gateway,
          paymentId,
        }),
      });

      const result = await response.json();
      if (!response.ok || result.error) {
        throw new Error(result.error || "Failed to submit order. Please try again.");
      }

      const generatedId = `WE4U-${Date.now().toString(36).toUpperCase()}`;
      setOrderReference(generatedId);
      setIsSubmitting(false);
      setIsSuccess(true);
      clearCart();
    } catch (err) {
      console.error("Order submission error:", err);
      const errorMessage = err instanceof Error ? err.message : "Failed to submit order. Please try again.";
      setErrors({ form: errorMessage });
      setIsSubmitting(false);
    }
  };

  const handleRazorpayPayment = async () => {
    setIsSubmitting(true);
    setErrors({});

    // Load SDK if not already present
    let ready = typeof (window as any).Razorpay === "function";
    if (!ready) {
      const loaded = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
      if (loaded) {
        // Poll up to 3s for SDK to evaluate
        await new Promise<void>((resolve) => {
          let tries = 0;
          const poll = setInterval(() => {
            tries++;
            if (typeof (window as any).Razorpay === "function" || tries > 20) {
              clearInterval(poll);
              resolve();
            }
          }, 150);
        });
        ready = typeof (window as any).Razorpay === "function";
      }
    }

    if (!ready) {
      setErrors({ form: "Razorpay could not be loaded. Please disable your ad-blocker and try again." });
      setIsSubmitting(false);
      return;
    }

    try {
      // 1. Create real server-side order
      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total, currency }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || orderData.error || !orderData.orderId) {
        throw new Error(orderData.error || "Failed to initialize Razorpay server order.");
      }

      // 2. Launch Razorpay Checkout with official order_id
      const rzp = new (window as any).Razorpay({
        key: orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.orderId,
        name: "WE4U Store",
        description: "WE4U Order Payment",
        prefill: {
          name: `${formData.firstName} ${formData.lastName}`.trim(),
          email: formData.email,
          contact: formData.phone,
        },
        theme: { color: "#a94c58" },
        handler: async (response: any) => {
          try {
            // 3. Verify signature server-side
            const verifyRes = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || "Payment signature verification failed.");
            }

            await finalizeOrder("razorpay", response.razorpay_payment_id);
          } catch (vErr) {
            const vMsg = vErr instanceof Error ? vErr.message : "Payment verification failed.";
            setErrors({ form: vMsg });
            setIsSubmitting(false);
          }
        },
        modal: { ondismiss: () => setIsSubmitting(false) },
      });

      rzp.on("payment.failed", (response: any) => {
        setErrors({ form: response.error?.description || "Razorpay payment failed." });
        setIsSubmitting(false);
      });

      rzp.open();
    } catch (err) {
      console.error("Razorpay open error:", err);
      const msg = err instanceof Error ? err.message : "Could not initialize Razorpay checkout.";
      setErrors({ form: msg });
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (currency === "INR") {
      setPaymentGateway("razorpay");
    } else {
      setPaymentGateway("paypal");
    }
  }, [currency]);

  const handlePayPalPayment = async () => {
    setIsSubmitting(true);
    setErrors({});

    try {
      const res = await fetch("/api/paypal/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total, currency }),
      });

      const data = await res.json();
      if (!res.ok || data.error || !data.orderId) {
        throw new Error(data.error || "Failed to initialize PayPal payment on server.");
      }

      if (data.approveUrl) {
        // Direct redirect to PayPal's official live payment portal
        window.location.href = data.approveUrl;
      } else {
        throw new Error("Could not obtain PayPal checkout URL.");
      }
    } catch (err) {
      console.error("PayPal Express Checkout Error:", err);
      const msg = err instanceof Error ? err.message : "Could not initialize PayPal checkout.";
      setErrors({ form: msg });
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-brand-bg min-h-screen py-16 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-burgundy"></div>
      </div>
    );
  }

  const displayFormatted = (val: number) => {
    if (isINR) {
      return `₹${Math.round(val).toLocaleString("en-IN")}`;
    }
    return `$${val.toFixed(2)}`;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const validateStep1 = () => {
    const tempErrors: Record<string, string> = {};
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      tempErrors.email = "Please enter a valid email address.";
    }
    if (!formData.firstName) tempErrors.firstName = "First name is required.";
    if (!formData.lastName) tempErrors.lastName = "Last name is required.";
    if (!formData.address) tempErrors.address = "Address is required.";
    if (!formData.city) tempErrors.city = "City is required.";
    if (!formData.postalCode || !/^\d{5,6}$/.test(formData.postalCode)) {
      tempErrors.postalCode = "Enter a valid postal code (5-6 digits).";
    }
    if (!formData.phone || !/^\+?[\d\s-]{10,15}$/.test(formData.phone)) {
      tempErrors.phone = "Enter a valid phone number (10-15 digits).";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleContinueToPayment = (e: React.MouseEvent) => {
    e.preventDefault();
    if (validateStep1()) {
      setDirection(1);
      setStep(2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (validateStep1()) {
        setDirection(1);
        setStep(2);
      }
      return;
    }

    if (paymentGateway === "razorpay") {
      await handleRazorpayPayment();
    }
  };
  if (isSuccess) {
    return (
      <div className="bg-brand-bg min-h-screen py-16 md:py-24 flex items-center justify-center px-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 180 }}
          className="max-w-[500px] w-full mx-auto px-6 text-center flex flex-col items-center gap-5 border border-brand-border rounded-xl p-8 md:p-10 bg-white shadow-md"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 220, damping: 12 }}
            className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-1"
          >
            <CheckCircle2 className="w-10 h-10" />
          </motion.div>

          <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-extrabold">ORDER CONFIRMED</span>
          
          <h1 className="font-serif text-3xl font-extrabold text-brand-dark">Thank You For Your Order!</h1>
          
          <div className="w-full bg-[#fcf8f5] border border-brand-border rounded-md p-3.5 flex items-center justify-between text-xs">
            <span className="text-brand-muted-dark">Order Reference:</span>
            <span className="font-sweet font-bold text-brand-dark">{orderReference || "WE4U-SUCCESS"}</span>
          </div>

          <p className="text-xs text-brand-muted-dark leading-relaxed">
            Your payment via <strong className="text-brand-dark uppercase">{paymentGateway}</strong> has been successfully verified. We sent an instant order receipt to <span className="font-bold text-brand-dark">{formData.email}</span>.
          </p>

          <div className="w-full bg-amber-50/70 border border-amber-200/80 rounded-md p-3 text-left text-[11px] text-amber-900 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-700 flex-shrink-0" />
            <div>
              <p className="font-bold">Estimated Delivery: 3 to 5 Business Days</p>
              <p className="text-[10px] text-amber-800">We are hand-inspecting and packaging your items now.</p>
            </div>
          </div>

          <div className="w-full border-t border-brand-border pt-5 mt-1 flex flex-col sm:flex-row gap-3">
            <Link 
              href="/account" 
              className="flex-1 bg-white border border-brand-dark text-brand-dark text-[10px] font-sweet tracking-widest py-3 rounded-md hover:bg-brand-dark hover:text-white transition-all text-center font-bold"
            >
              VIEW MY ORDERS
            </Link>
            <Link 
              href="/dresses" 
              className="flex-1 bg-brand-burgundy text-white text-[10px] font-sweet tracking-widest py-3 rounded-md hover:bg-brand-burgundy/90 transition-all shadow-sm text-center font-bold"
            >
              CONTINUE SHOPPING
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        
        {/* Navigation & Header */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <Link href="/cart" className="flex items-center gap-1.5 text-[10px] font-sweet tracking-wider text-brand-dark hover:text-brand-burgundy transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> BACK TO BAG
            </Link>
            <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-4">Checkout</h1>
          </div>

          {/* Interactive Step Progress Tracker */}
          <div className="w-full md:max-w-[280px]">
            <div className="flex items-center justify-between relative">
              {/* Connector line */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-brand-border z-0" />
              <motion.div 
                className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-brand-burgundy z-0"
                initial={false}
                animate={{ width: step === 2 ? "100%" : "0%" }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
              />

              {/* Step 1 Circle */}
              <div className="z-10 flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (step === 2) {
                      setDirection(-1);
                      setStep(1);
                    }
                  }}
                  disabled={step === 1}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold border transition-all duration-300 ${
                    step === 2
                      ? "bg-brand-burgundy text-white border-brand-burgundy cursor-pointer hover:scale-105 active:scale-95"
                      : "bg-brand-burgundy text-white border-brand-burgundy cursor-default"
                  }`}
                >
                  {step === 2 ? "✓" : "1"}
                </button>
                <span className="text-[9px] font-sweet text-brand-dark">Delivery</span>
              </div>

              {/* Step 2 Circle */}
              <div className="z-10 flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (step === 1 && validateStep1()) {
                      setDirection(1);
                      setStep(2);
                    }
                  }}
                  disabled={step === 2}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold border transition-all duration-300 ${
                    step === 2
                      ? "bg-brand-burgundy text-white border-brand-burgundy cursor-default"
                      : "bg-brand-bg text-brand-muted-dark border-brand-border cursor-not-allowed"
                  }`}
                >
                  2
                </button>
                <span className={`text-[9px] font-sweet transition-colors duration-300 ${step === 2 ? "text-brand-dark" : "text-brand-muted-dark opacity-60"}`}>
                  Payment
                </span>
              </div>
            </div>
          </div>
        </div>

        {errors.form && (
          <div className="mb-6 p-4 bg-brand-burgundy/10 border border-brand-burgundy/25 rounded-md flex items-start gap-2.5 text-brand-burgundy text-xs">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{errors.form}</span>
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-brand-border rounded-md">
            <p className="text-sm text-brand-muted-dark">Your bag is empty. Please add items to checkout.</p>
            <Link href="/collections" className="mt-3 inline-block bg-brand-burgundy text-white text-[10px] font-sweet tracking-widest py-3 px-8 rounded-sm hover:bg-brand-burgundy/90 transition-colors">
              SHOP NOW
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Left Column: Checkout Forms with Animated Steps */}
            <div className="lg:col-span-7 relative overflow-hidden min-h-[460px]">
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                {step === 1 ? (
                  <motion.div
                    key="step-delivery"
                    custom={direction}
                    variants={stepVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="flex flex-col gap-6"
                  >
                    {/* 1. Contact Info */}
                    <div className="border border-brand-border rounded-md p-5 bg-brand-bg">
                      <h3 className="font-serif text-xs font-bold text-brand-dark mb-4 border-b border-brand-border pb-2">CONTACT INFORMATION</h3>
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1">
                          <label htmlFor="email" className="text-[10px] font-sweet text-brand-muted-dark">Email Address</label>
                          <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className={`bg-brand-bg border rounded-sm py-2 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                              errors.email ? "border-brand-burgundy" : "border-brand-border"
                            }`}
                            placeholder="you@example.com"
                          />
                          <ErrorSpan message={errors.email} />
                        </div>
                      </div>
                    </div>

                    {/* 2. Shipping Address */}
                    <div className="border border-brand-border rounded-md p-5 bg-brand-bg">
                      <h3 className="font-serif text-xs font-bold text-brand-dark mb-4 border-b border-brand-border pb-2">SHIPPING ADDRESS</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <label htmlFor="firstName" className="text-[10px] font-sweet text-brand-muted-dark">First Name</label>
                          <input
                            type="text"
                            id="firstName"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            className={`bg-brand-bg border rounded-sm py-2 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                              errors.firstName ? "border-brand-burgundy" : "border-brand-border"
                            }`}
                          />
                          <ErrorSpan message={errors.firstName} />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor="lastName" className="text-[10px] font-sweet text-brand-muted-dark">Last Name</label>
                          <input
                            type="text"
                            id="lastName"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            className={`bg-brand-bg border rounded-sm py-2 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                              errors.lastName ? "border-brand-burgundy" : "border-brand-border"
                            }`}
                          />
                          <ErrorSpan message={errors.lastName} />
                        </div>

                        <div className="flex flex-col gap-1 sm:col-span-2">
                          <label htmlFor="address" className="text-[10px] font-sweet text-brand-muted-dark">Address Line 1</label>
                          <input
                            type="text"
                            id="address"
                            name="address"
                            value={formData.address}
                            onChange={handleInputChange}
                            className={`bg-brand-bg border rounded-sm py-2 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                              errors.address ? "border-brand-burgundy" : "border-brand-border"
                            }`}
                            placeholder="123 Main Street, Apt 4B"
                          />
                          <ErrorSpan message={errors.address} />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor="city" className="text-[10px] font-sweet text-brand-muted-dark">City</label>
                          <input
                            type="text"
                            id="city"
                            name="city"
                            value={formData.city}
                            onChange={handleInputChange}
                            className={`bg-brand-bg border rounded-sm py-2 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                              errors.city ? "border-brand-burgundy" : "border-brand-border"
                            }`}
                          />
                          <ErrorSpan message={errors.city} />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label htmlFor="postalCode" className="text-[10px] font-sweet text-brand-muted-dark">Postal Code</label>
                          <input
                            type="text"
                            id="postalCode"
                            name="postalCode"
                            value={formData.postalCode}
                            onChange={handleInputChange}
                            className={`bg-brand-bg border rounded-sm py-2 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                              errors.postalCode ? "border-brand-burgundy" : "border-brand-border"
                            }`}
                            placeholder="10001"
                          />
                          <ErrorSpan message={errors.postalCode} />
                        </div>

                        <div className="flex flex-col gap-1 sm:col-span-2">
                          <label htmlFor="phone" className="text-[10px] font-sweet text-brand-muted-dark">Phone Number (for delivery updates)</label>
                          <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className={`bg-brand-bg border rounded-sm py-2 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                              errors.phone ? "border-brand-burgundy" : "border-brand-border"
                            }`}
                            placeholder="+1 555-0199"
                          />
                          <ErrorSpan message={errors.phone} />
                        </div>
                      </div>
                    </div>

                    <Interactive hover="scale" tap={true} className="w-full mt-2">
                      <button
                        type="button"
                        onClick={handleContinueToPayment}
                        className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[11px] tracking-widest h-11 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm"
                      >
                        CONTINUE TO PAYMENT
                      </button>
                    </Interactive>
                  </motion.div>
                ) : (
                  <motion.div
                    key="step-payment"
                    custom={direction}
                    variants={stepVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="flex flex-col gap-6"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setDirection(-1);
                        setStep(1);
                      }}
                      className="flex items-center gap-1.5 text-[9px] font-sweet tracking-wider text-brand-muted-dark hover:text-brand-burgundy transition-colors self-start mb-2"
                    >
                      <ArrowLeft className="w-3 h-3" /> BACK TO DELIVERY INFO
                    </button>

                    {/* 3. Secure Payment Gateway Selection Header */}
                    <div className="border border-brand-border rounded-lg p-5 bg-white shadow-xs flex flex-col gap-4">
                      
                      <div className="flex items-center justify-between border-b border-brand-border pb-3">
                        <div className="flex items-center gap-2">
                          <Lock className="w-4 h-4 text-emerald-700" />
                          <h3 className="font-serif text-xs font-bold text-brand-dark uppercase tracking-wider">Select Payment Method</h3>
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] font-sweet text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 font-bold">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          <span>256-BIT BANK SSL ENCRYPTED</span>
                        </div>
                      </div>

                      {/* Security Reassurance Callout */}
                      <div className="p-3 rounded-md bg-amber-50/60 border border-amber-200/80 text-[10px] text-amber-900 flex items-center gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-amber-700 flex-shrink-0" />
                        <span><strong>WE4U Buyer Protection:</strong> Your financial data is fully encrypted and never stored on our servers. All transactions are 100% risk-free.</span>
                      </div>

                      {/* Gateway Option 1: Razorpay */}
                      <div
                        onClick={() => setPaymentGateway("razorpay")}
                        className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 flex flex-col gap-2.5 relative ${
                          paymentGateway === "razorpay"
                            ? "border-brand-burgundy bg-brand-burgundy/5 shadow-xs ring-1 ring-brand-burgundy/30"
                            : "border-brand-border hover:border-brand-burgundy/50 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              paymentGateway === "razorpay" ? "border-brand-burgundy bg-brand-burgundy" : "border-brand-border"
                            }`}>
                              {paymentGateway === "razorpay" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </div>
                            <RazorpayLogo />
                          </div>
                          <span className="text-[9px] font-sweet font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-xs">
                            INSTANT UPI / CARDS / NETBANKING
                          </span>
                        </div>
                        
                        <p className="text-[11px] text-brand-muted-dark pl-7 leading-relaxed">
                          Pay instantly via UPI (Google Pay, PhonePe, Paytm), Debit/Credit Cards, Wallets, and NetBanking.
                        </p>

                        <div className="pl-7 pt-1 flex items-center gap-2">
                          <UpiBadges />
                        </div>
                      </div>

                      {/* Gateway Option 2: PayPal */}
                      <div
                        onClick={() => setPaymentGateway("paypal")}
                        className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 flex flex-col gap-2.5 relative ${
                          paymentGateway === "paypal"
                            ? "border-[#0079C1] bg-[#0079C1]/5 shadow-xs ring-1 ring-[#0079C1]/30"
                            : "border-brand-border hover:border-[#0079C1]/50 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              paymentGateway === "paypal" ? "border-[#0079C1] bg-[#0079C1]" : "border-brand-border"
                            }`}>
                              {paymentGateway === "paypal" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </div>
                            <PaypalLogo className="h-4" />
                          </div>
                          <span className="text-[9px] font-sweet font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-xs">
                            US & GLOBAL (PAYPAL / PAYLATER)
                          </span>
                        </div>

                        <p className="text-[11px] text-brand-muted-dark pl-7 leading-relaxed">
                          Safe & seamless checkout with PayPal balance, PayLater 4x installments, or US / International Cards.
                        </p>

                        <div className="pl-7 pt-1 flex items-center gap-2 text-[9px] font-sweet font-semibold text-blue-900">
                          <span className="px-2 py-0.5 bg-blue-50 border border-blue-200 rounded">PayPal Balance</span>
                          <span className="px-2 py-0.5 bg-blue-50 border border-blue-200 rounded">PayLater</span>
                          <span className="px-2 py-0.5 bg-blue-50 border border-blue-200 rounded">US Cards</span>
                        </div>
                      </div>

                      {/* Gateway Option 3: Stripe Credit/Debit Card */}
                      <div
                        onClick={() => setPaymentGateway("stripe")}
                        className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 flex flex-col gap-2.5 relative ${
                          paymentGateway === "stripe"
                            ? "border-[#635bff] bg-[#635bff]/5 shadow-xs ring-1 ring-[#635bff]/30"
                            : "border-brand-border hover:border-[#635bff]/50 bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              paymentGateway === "stripe" ? "border-[#635bff] bg-[#635bff]" : "border-brand-border"
                            }`}>
                              {paymentGateway === "stripe" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-serif font-bold text-sm text-brand-dark">Credit / Debit Card</span>
                              <StripeLogo className="h-4" />
                            </div>
                          </div>
                          <span className="text-[9px] font-sweet font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-xs">
                            PCI-DSS LEVEL 1 COMPLIANT
                          </span>
                        </div>

                        <p className="text-[11px] text-brand-muted-dark pl-7 leading-relaxed">
                          Pay directly with any Visa, Mastercard, American Express, or Discover card. Encrypted via Stripe.
                        </p>

                        <div className="pl-7 pt-1">
                          <CardNetworkBadges />
                        </div>
                      </div>

                      {/* Active Order Summary Badge */}
                      <div className="p-3 bg-[#ebe5e1]/40 border border-brand-border rounded-md text-[10px] text-brand-muted-dark flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Active Gateway: <strong className="text-brand-dark uppercase font-bold">{paymentGateway}</strong></span>
                        </div>
                        <span className="text-[10px] font-sweet font-bold text-brand-burgundy">TOTAL TO PAY: {displayFormatted(total)}</span>
                      </div>
                    </div>

                    {/* Active Gateway Execution Section */}
                    {paymentGateway === "paypal" ? (
                      <div className="w-full mt-3 flex flex-col gap-4 p-5 bg-white border border-brand-border rounded-lg shadow-xs">
                        <div className="flex items-center justify-between border-b border-brand-border pb-3">
                          <span className="text-[10px] font-sweet text-brand-muted-dark flex items-center gap-1.5 font-bold">
                            <Lock className="w-3.5 h-3.5 text-[#003087]" />
                            PAYPAL SECURE CHECKOUT
                          </span>
                          <span className="text-[9px] font-sweet text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            100% BUYER PROTECTION
                          </span>
                        </div>

                        <Interactive hover="scale" tap={true} className="w-full">
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={handlePayPalPayment}
                            className="w-full bg-[#FFC439] hover:bg-[#F2BA36] text-[#003087] font-sans font-bold text-sm h-12 rounded-md transition-all duration-200 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                          >
                            {isSubmitting ? (
                              <span className="flex items-center justify-center gap-2 text-xs">
                                <span className="animate-spin rounded-full h-4 w-4 border-2 border-[#003087] border-t-transparent" />
                                CONNECTING TO PAYPAL LIVE...
                              </span>
                            ) : (
                              <span className="flex items-center justify-center gap-2">
                                <span className="font-extrabold italic text-base">PayPal</span>
                                <span className="text-xs font-semibold text-[#0079C1]">Express Checkout</span>
                              </span>
                            )}
                          </button>
                        </Interactive>

                        <div className="text-center text-[10px] text-brand-muted-dark leading-relaxed">
                          Encrypted & Verified • Pay with PayPal Balance, PayLater 4x, or US/Global Cards
                        </div>
                      </div>
                    ) : paymentGateway === "stripe" ? (
                      <div className="mt-3 p-4 bg-white border border-brand-border rounded-lg shadow-xs">
                        <div className="flex items-center justify-between border-b border-brand-border pb-3 mb-3">
                          <span className="text-[10px] font-sweet text-brand-muted-dark flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-[#635bff]" />
                            STRIPE CARD ENCRYPTION
                          </span>
                          <span className="text-[9px] font-sweet text-purple-700 font-bold">256-BIT ENCRYPTED</span>
                        </div>
                        <Elements stripe={stripePromise}>
                          <StripeCardForm
                            total={total}
                            currency={currency}
                            onSuccess={async (piId) => {
                              setIsSubmitting(true);
                              await finalizeOrder("stripe", piId);
                            }}
                            onError={(msg) => setErrors({ form: msg })}
                          />
                        </Elements>
                      </div>
                    ) : (
                      <Interactive hover="scale" tap={true} className="w-full mt-2">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[11px] tracking-widest h-12 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-md disabled:bg-brand-burgundy/50 disabled:cursor-not-allowed"
                        >
                          {isSubmitting ? (
                            <span className="flex items-center justify-center gap-2">
                              <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              LAUNCHING SECURE RAZORPAY...
                            </span>
                          ) : (
                            <span className="flex items-center gap-2">
                              <Lock className="w-4 h-4" />
                              PAY SECURELY VIA RAZORPAY ({displayFormatted(total)})
                            </span>
                          )}
                        </button>
                      </Interactive>
                    )}

                    {/* Trust Badges Footer */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-brand-bg border border-brand-border rounded-lg text-center mt-2">
                      <div className="flex flex-col items-center gap-1">
                        <Lock className="w-4 h-4 text-emerald-700" />
                        <span className="font-serif text-[10px] font-bold text-brand-dark">256-Bit SSL</span>
                        <span className="text-[9px] text-brand-muted-dark">Bank Encryption</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <ShieldCheck className="w-4 h-4 text-brand-burgundy" />
                        <span className="font-serif text-[10px] font-bold text-brand-dark">Buyer Protection</span>
                        <span className="text-[9px] text-brand-muted-dark">100% Money Back</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <Award className="w-4 h-4 text-amber-700" />
                        <span className="font-serif text-[10px] font-bold text-brand-dark">PCI-DSS Compliant</span>
                        <span className="text-[9px] text-brand-muted-dark">Verified Merchant</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <CheckCircle2 className="w-4 h-4 text-blue-700" />
                        <span className="font-serif text-[10px] font-bold text-brand-dark">Instant Refund</span>
                        <span className="text-[9px] text-brand-muted-dark">7-Day Guarantee</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            {/* Right Column: Sticky Order Items Summary */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 h-fit flex flex-col gap-6">
              
              <div className="border border-brand-border rounded-md p-5 bg-brand-bg flex flex-col gap-4">
                <h3 className="font-serif text-xs font-bold text-brand-dark border-b border-brand-border pb-2">ORDER ITEMS</h3>
                
                <div className="flex flex-col gap-4 max-h-[220px] overflow-y-auto pr-1">
                  {cartItems.map((item, idx) => (
                    <div key={`${item.product.id}-${item.size}`} className="flex gap-3 justify-between items-center text-xs">
                      <div className="flex gap-2 items-center">
                        <div className="w-[45px] aspect-[3/4] rounded-sm overflow-hidden bg-brand-border flex-shrink-0">
                          <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url('${item.product.images[0]}')` }} />
                        </div>
                        <div>
                          <span className="font-bold text-brand-dark block line-clamp-1">{item.product.name}</span>
                          <span className="text-[9px] font-sweet text-brand-muted-dark">QTY: {item.quantity} • SIZE: {item.size}</span>
                        </div>
                      </div>
                      <span className="font-semibold text-brand-burgundy">{formatPrice(item.product.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-brand-border pt-4 flex flex-col gap-2.5 text-xs text-brand-muted-dark">
                  {/* Free Shipping Progress Tracker */}
                  <div className="flex flex-col gap-1.5 bg-[#ebe5e1]/20 p-3 rounded-sm mb-2">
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

                  {/* Interactive Promo Code Box */}
                  <div className="border-t border-brand-border pt-3 mt-1 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-sweet text-brand-muted-dark font-bold">PROMO CODE</span>
                      <button
                        type="button"
                        onClick={() => { setPromoInput("WE4U10"); setPromoApplied(true); setPromoError(""); }}
                        className="text-[9px] font-sweet text-brand-burgundy font-semibold hover:underline"
                      >
                        Use WE4U10 (10% OFF)
                      </button>
                    </div>

                    {promoApplied ? (
                      <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded text-xs text-emerald-800 font-semibold">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          WE4U10 Applied (-10%)
                        </span>
                        <button
                          type="button"
                          onClick={() => setPromoApplied(false)}
                          className="text-[10px] font-sweet text-brand-burgundy underline hover:opacity-80"
                        >
                          REMOVE
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="PROMO CODE (e.g. WE4U10)"
                          className="flex-1 bg-white border border-brand-border rounded py-1.5 px-3 text-xs uppercase focus:outline-none focus:border-brand-burgundy"
                        />
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          className="px-4 py-1.5 bg-brand-dark text-white text-[10px] font-sweet rounded hover:bg-brand-burgundy transition-colors"
                        >
                          APPLY
                        </button>
                      </div>
                    )}
                    {promoError && <span className="text-[9px] text-brand-burgundy font-medium">{promoError}</span>}
                  </div>

                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{displayFormatted(subtotal)}</span>
                  </div>

                  {promoApplied && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Discount (10% OFF)</span>
                      <span>-{displayFormatted(discountAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? "FREE" : displayFormatted(shipping)}</span>
                  </div>
                  <div className="border-t border-brand-border pt-3.5 flex justify-between text-sm font-bold text-brand-dark">
                    <span>Total</span>
                    <span className="text-brand-burgundy font-extrabold">{displayFormatted(total)}</span>
                  </div>
                </div>

                {step === 1 ? (
                  <Interactive hover="scale" tap={true} className="w-full mt-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        if (validateStep1()) {
                          setDirection(1);
                          setStep(2);
                        }
                      }}
                      className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[11px] tracking-widest h-11 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm"
                    >
                      CONTINUE TO PAYMENT
                    </button>
                  </Interactive>
                ) : paymentGateway === "paypal" ? (
                  <Interactive hover="scale" tap={true} className="w-full mt-2">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handlePayPalPayment}
                      className="w-full bg-[#0079C1] hover:bg-[#00457C] text-white font-sweet text-[11px] tracking-widest h-12 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-md disabled:bg-[#0079C1]/50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                          CONNECTING TO PAYPAL...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Lock className="w-4 h-4" />
                          PAY VIA PAYPAL ({displayFormatted(total)})
                        </span>
                      )}
                    </button>
                  </Interactive>
                ) : (
                  <Interactive hover="scale" tap={true} className="w-full mt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[11px] tracking-widest h-12 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-md disabled:bg-brand-burgundy/50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          LAUNCHING SECURE RAZORPAY...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Lock className="w-4 h-4" />
                          PAY SECURELY VIA RAZORPAY ({displayFormatted(total)})
                        </span>
                      )}
                    </button>
                  </Interactive>
                )}

                <div className="flex items-center gap-2 justify-center text-[10px] text-brand-muted-dark opacity-80 mt-2">
                  <ShieldCheck className="w-4 h-4 text-brand-burgundy" />
                  <span>Secure SSL payments powered by Stripe</span>
                </div>
              </div>

            </div>

          </form>
        )}

      </div>
    </div>
  );
}
