"use client";

import { createContext, useContext, useEffect, useState } from "react";

type CurrencyType = "INR" | "USD";

interface CurrencyContextType {
  currency: CurrencyType;
  symbol: string;
  formatPrice: (priceInUSD: number) => string;
  setCurrency: (currency: CurrencyType) => void;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyType>("INR");

  useEffect(() => {
    const stored = localStorage.getItem("we4u-currency");
    if (stored === "USD" || stored === "INR") {
      setCurrencyState(stored);
    }
  }, []);

  const setCurrency = (curr: CurrencyType) => {
    setCurrencyState(curr);
    localStorage.setItem("we4u-currency", curr);
  };

  const symbol = currency === "INR" ? "₹" : "$";

  const formatPrice = (priceInUSD: number) => {
    const rate = currency === "INR" ? 83 : 1;
    const converted = priceInUSD * rate;
    
    if (currency === "INR") {
      // Indian format rounding to nearest rupee
      return `₹${Math.round(converted).toLocaleString("en-IN")}`;
    }
    // US format with 2 decimals
    return `$${converted.toFixed(2)}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, symbol, formatPrice, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
}
