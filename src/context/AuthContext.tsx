"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  ShopifyCustomer,
  loginShopifyCustomer,
  registerShopifyCustomer,
  recoverShopifyCustomerPassword,
  fetchShopifyCustomer,
  updateShopifyCustomer,
} from "@/lib/shopify";

export type AppUser = ShopifyCustomer;

interface AuthContextType {
  user: AppUser | null;
  customerToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  recoverPassword: (email: string) => Promise<boolean>;
  updateProfile: (input: { firstName?: string; lastName?: string; phone?: string; password?: string }) => Promise<void>;
  refreshCustomer: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [customerToken, setCustomerToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadCustomer = async (token: string) => {
    try {
      setIsLoading(true);
      const customerData = await fetchShopifyCustomer(token);
      if (customerData) {
        setUser(customerData);
      } else {
        localStorage.removeItem("we4u_shopify_customer_token");
        setCustomerToken(null);
        setUser(null);
      }
    } catch (err) {
      console.error("Error fetching Shopify customer profile:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("we4u_shopify_customer_token");
    if (token) {
      setCustomerToken(token);
      loadCustomer(token);
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await loginShopifyCustomer(email, password);
      if (res && res.token) {
        setCustomerToken(res.token);
        localStorage.setItem("we4u_shopify_customer_token", res.token);
        await loadCustomer(res.token);
      }
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  };

  const register = async (email: string, password: string, firstName: string, lastName: string) => {
    setIsLoading(true);
    try {
      await registerShopifyCustomer({ email, password, firstName, lastName });
      // Automatically sign in customer after successful Shopify registration
      await login(email, password);
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  };

  const recoverPassword = async (email: string): Promise<boolean> => {
    return await recoverShopifyCustomerPassword(email);
  };

  const updateProfile = async (input: { firstName?: string; lastName?: string; phone?: string; password?: string }) => {
    if (!customerToken) throw new Error("No active customer session");
    setIsLoading(true);
    try {
      await updateShopifyCustomer(customerToken, input);
      await loadCustomer(customerToken);
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  };

  const refreshCustomer = async () => {
    if (customerToken) {
      await loadCustomer(customerToken);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      localStorage.removeItem("we4u_shopify_customer_token");
      setCustomerToken(null);
      setUser(null);
    } catch (error) {
      console.error("Error signing out:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        customerToken,
        isLoading,
        login,
        register,
        recoverPassword,
        updateProfile,
        refreshCustomer,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
