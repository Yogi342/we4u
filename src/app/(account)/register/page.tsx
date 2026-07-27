"use client";

import { useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, ArrowRight, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { Animated, Interactive } from "@/components/ui/Animated";

export default function RegisterPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const router = useRouter();
  const resolvedParams = use(searchParams);
  const redirectTo = resolvedParams.redirect || "/account";
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const tempErrors: Record<string, string> = {};

    if (!name) tempErrors.name = "Full name is required.";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      tempErrors.email = "Please enter a valid email address.";
    }
    if (!password || password.length < 6) {
      tempErrors.password = "Password must be at least 6 characters.";
    }
    if (password !== confirmPassword) {
      tempErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(tempErrors);
    if (Object.keys(tempErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
        },
      });

      if (error) {
        setErrors({ form: error.message });
      } else {
        router.push(redirectTo);
      }
    } catch (err) {
      setErrors({ form: "An unexpected error occurred. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-brand-bg min-h-screen py-16 flex items-center justify-center px-4">
      <Animated 
        animation="scaleIn" 
        className="max-w-[400px] w-full mx-auto px-6 py-8 border border-brand-border rounded-md bg-brand-bg shadow-sm"
      >
        
        <div className="text-center mb-8">
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">JOIN WE4U</span>
          <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1">Create Account</h1>
          <p className="text-xs text-brand-muted-dark mt-1">
            Get early access to weekly collections.
          </p>
        </div>

        {errors.form && (
          <div className="mb-6 p-4 bg-brand-burgundy/10 border border-brand-burgundy/25 rounded-md flex items-start gap-2.5 text-brand-burgundy text-xs">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{errors.form}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          {/* Name */}
          <div className="flex flex-col gap-1">
            <label htmlFor="name" className="text-[10px] font-sweet text-brand-dark">Full Name</label>
            <div className="relative flex items-center">
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full bg-brand-bg border rounded-sm py-2 pl-4 pr-10 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                  errors.name ? "border-brand-burgundy" : "border-brand-border"
                }`}
                placeholder="Jane Doe"
              />
              <User className="w-4 h-4 text-brand-muted-dark opacity-60 absolute right-3" />
            </div>
            {errors.name && <span className="text-[9px] text-brand-burgundy mt-1 font-medium">{errors.name}</span>}
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-[10px] font-sweet text-brand-dark">Email Address</label>
            <div className="relative flex items-center">
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full bg-brand-bg border rounded-sm py-2 pl-4 pr-10 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                  errors.email ? "border-brand-burgundy" : "border-brand-border"
                }`}
                placeholder="you@example.com"
              />
              <Mail className="w-4 h-4 text-brand-muted-dark opacity-60 absolute right-3" />
            </div>
            {errors.email && <span className="text-[9px] text-brand-burgundy mt-1 font-medium">{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <label htmlFor="password" className="text-[10px] font-sweet text-brand-dark">Password</label>
            <div className="relative flex items-center">
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full bg-brand-bg border rounded-sm py-2 pl-4 pr-10 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                  errors.password ? "border-brand-burgundy" : "border-brand-border"
                }`}
                placeholder="••••••"
              />
              <Lock className="w-4 h-4 text-brand-muted-dark opacity-60 absolute right-3" />
            </div>
            {errors.password && <span className="text-[9px] text-brand-burgundy mt-1 font-medium">{errors.password}</span>}
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-1">
            <label htmlFor="confirmPassword" className="text-[10px] font-sweet text-brand-dark">Confirm Password</label>
            <div className="relative flex items-center">
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`w-full bg-brand-bg border rounded-sm py-2 pl-4 pr-10 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                  errors.confirmPassword ? "border-brand-burgundy" : "border-brand-border"
                }`}
                placeholder="••••••"
              />
              <Lock className="w-4 h-4 text-brand-muted-dark opacity-60 absolute right-3" />
            </div>
            {errors.confirmPassword && <span className="text-[9px] text-brand-burgundy mt-1 font-medium">{errors.confirmPassword}</span>}
          </div>

          <Interactive hover="scale" tap={true} className="w-full mt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest h-11 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"} <ArrowRight className="w-4 h-4" />
            </button>
          </Interactive>
        </form>

        <div className="border-t border-brand-border pt-6 mt-6 text-center text-xs text-brand-muted-dark">
          Already have an account?{" "}
          <Link 
            href={`/login${redirectTo !== "/account" ? "?redirect=" + encodeURIComponent(redirectTo) : ""}`} 
            className="font-bold text-brand-burgundy hover:underline"
          >
            Sign In
          </Link>
        </div>

      </Animated>
    </div>
  );
}
