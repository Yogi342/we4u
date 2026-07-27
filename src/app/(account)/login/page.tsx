"use client";

import { useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowRight, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { Animated, Interactive } from "@/components/ui/Animated";

export default function LoginPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const router = useRouter();
  const resolvedParams = use(searchParams);
  const redirectTo = resolvedParams.redirect || "/account";
  
  // Login States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forgot Password States
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);
  const [isSubmittingReset, setIsSubmittingReset] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const tempErrors: Record<string, string> = {};
    
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      tempErrors.email = "Please enter a valid email address.";
    }
    if (!password || password.length < 6) {
      tempErrors.password = "Password must be at least 6 characters.";
    }

    setErrors(tempErrors);
    if (Object.keys(tempErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const { error, data: authData } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrors({ form: error.message });
      } else {
        // If they are an admin, sign them out of the storefront client and direct them to the admin portal
        if (authData.user) {
          const { data: profile } = await supabase
            .from("users")
            .select("role")
            .eq("id", authData.user.id)
            .maybeSingle();

          if (profile?.role === "admin") {
            await supabase.auth.signOut();
            setErrors({ form: "Administrator accounts are not permitted on the storefront. Please use the Administrator Portal to sign in." });
            setIsSubmitting(false);
            return;
          }
        }
        router.push(redirectTo);
        router.refresh();
      }
    } catch (err) {
      setErrors({ form: "An unexpected error occurred. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
      setResetError("Please enter a valid email address.");
      return;
    }
    setResetError("");
    setResetSuccess(false);
    setIsSubmittingReset(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        setResetError(error.message);
      } else {
        setResetSuccess(true);
      }
    } catch (err) {
      setResetError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmittingReset(false);
    }
  };

  return (
    <div className="bg-brand-bg min-h-screen py-16 flex items-center justify-center px-4">
      
      {/* 1. Login View Card */}
      {!isForgotPassword ? (
        <Animated 
          animation="scaleIn" 
          key="login-card"
          className="max-w-[400px] w-full mx-auto px-6 py-8 border border-brand-border rounded-md bg-brand-bg shadow-sm"
        >
          <div className="text-center mb-8">
            <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">WELCOME BACK</span>
            <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1">Sign In</h1>
            <p className="text-xs text-brand-muted-dark mt-1">
              Access your orders, addresses, and wishlist.
            </p>
          </div>

          {errors.form && (
            <div className="mb-6 p-4 bg-brand-burgundy/10 border border-brand-burgundy/25 rounded-md flex items-start gap-2.5 text-brand-burgundy text-xs">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{errors.form}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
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
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-[10px] font-sweet text-brand-dark">Password</label>
                <button
                  type="button"
                  onClick={() => setIsForgotPassword(true)}
                  className="text-[9px] font-sweet text-brand-burgundy underline hover:text-brand-burgundy/80 cursor-pointer"
                >
                  FORGOT PASSWORD?
                </button>
              </div>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full bg-brand-bg border rounded-sm py-2 pl-4 pr-10 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                    errors.password ? "border-brand-burgundy" : "border-brand-border"
                  }`}
                  placeholder="••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-brand-muted-dark hover:text-brand-burgundy p-1"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <span className="text-[9px] text-brand-burgundy mt-1 font-medium">{errors.password}</span>}
            </div>

            <Interactive hover="scale" tap={true} className="w-full mt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest h-11 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
              >
                {isSubmitting ? "SIGNING IN..." : "SIGN IN"} <ArrowRight className="w-4 h-4" />
              </button>
            </Interactive>
          </form>

          <div className="border-t border-brand-border pt-6 mt-6 text-center text-xs text-brand-muted-dark">
            New to WE4U?{" "}
            <Link 
              href={`/register${redirectTo !== "/account" ? "?redirect=" + encodeURIComponent(redirectTo) : ""}`} 
              className="font-bold text-brand-burgundy hover:underline"
            >
              Create an Account
            </Link>
          </div>
        </Animated>
      ) : (
        // 2. Forgot Password Card
        <Animated 
          animation="scaleIn" 
          key="forgot-card"
          className="max-w-[400px] w-full mx-auto px-6 py-8 border border-brand-border rounded-md bg-brand-bg shadow-sm"
        >
          <div className="mb-6">
            <button
              onClick={() => {
                setIsForgotPassword(false);
                setResetSuccess(false);
                setResetError("");
              }}
              className="flex items-center gap-1.5 text-[9px] font-sweet tracking-wider text-brand-dark hover:text-brand-burgundy transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> BACK TO SIGN IN
            </button>
          </div>

          <div className="text-center mb-8">
            <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">RESET PASSWORD</span>
            <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1">Recovery</h1>
            <p className="text-xs text-brand-muted-dark mt-1 max-w-[280px] mx-auto leading-relaxed">
              Enter your email and we'll send you a secure link to reset your password.
            </p>
          </div>

          {resetSuccess ? (
            <div className="p-5 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-md text-center flex flex-col items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 animate-bounce" />
              <div>
                <h4 className="font-bold text-xs">Reset Link Sent</h4>
                <p className="text-[11px] text-emerald-700/95 mt-1 leading-relaxed">
                  We've emailed a password recovery link to <span className="font-semibold">{resetEmail}</span>. Please check your inbox.
                </p>
              </div>
              <button
                onClick={() => {
                  setIsForgotPassword(false);
                  setResetSuccess(false);
                }}
                className="mt-2 text-[10px] font-sweet text-brand-burgundy underline hover:text-brand-burgundy/80 font-bold"
              >
                RETURN TO SIGN IN
              </button>
            </div>
          ) : (
            <form onSubmit={handleResetRequest} className="flex flex-col gap-4">
              {resetError && (
                <div className="p-4 bg-brand-burgundy/10 border border-brand-burgundy/25 rounded-md flex items-start gap-2.5 text-brand-burgundy text-xs">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{resetError}</span>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label htmlFor="reset-email" className="text-[10px] font-sweet text-brand-dark">Email Address</label>
                <div className="relative flex items-center">
                  <input
                    type="email"
                    id="reset-email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full bg-brand-bg border border-brand-border rounded-sm py-2 pl-4 pr-10 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200"
                    placeholder="you@example.com"
                  />
                  <Mail className="w-4 h-4 text-brand-muted-dark opacity-60 absolute right-3" />
                </div>
              </div>

              <Interactive hover="scale" tap={true} className="w-full mt-2">
                <button
                  type="submit"
                  disabled={isSubmittingReset}
                  className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest h-11 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {isSubmittingReset ? "SENDING..." : "SEND RESET LINK"} <Mail className="w-4 h-4" />
                </button>
              </Interactive>
            </form>
          )}
        </Animated>
      )}

    </div>
  );
}
