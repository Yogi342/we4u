"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { Animated, Interactive } from "@/components/ui/Animated";

export default function ResetPasswordPage() {
  const router = useRouter();
  
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    // Check if recovery session is active (Supabase auto-authenticates via the link hash/code query)
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setHasSession(true);
      } else {
        setErrorMsg("Your password reset link is invalid, expired, or has already been used.");
      }
      setIsCheckingSession(false);
    };

    checkSession();
  }, []);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessMsg("Your password has been reset successfully. Redirecting to login...");
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      }
    } catch (err) {
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isCheckingSession) {
    return (
      <div className="bg-brand-bg min-h-screen flex items-center justify-center">
        <div className="text-center flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand-burgundy border-t-transparent rounded-full animate-spin" />
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-widest">VERIFYING RECOVERY SESSION...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-brand-bg min-h-screen py-16 flex items-center justify-center px-4">
      <Animated 
        animation="scaleIn" 
        className="max-w-[400px] w-full mx-auto px-6 py-8 border border-brand-border rounded-md bg-brand-bg shadow-sm"
      >
        
        <div className="text-center mb-8">
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">SECURITY UPDATE</span>
          <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1">New Password</h1>
          <p className="text-xs text-brand-muted-dark mt-1">
            Create a secure password for your account.
          </p>
        </div>

        {errorMsg && !hasSession ? (
          /* Invalid Session State */
          <div className="text-center py-4 flex flex-col items-center gap-4">
            <div className="p-4 bg-brand-burgundy/10 border border-brand-burgundy/25 rounded-md flex items-start gap-2.5 text-brand-burgundy text-xs text-left">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
            <Link 
              href="/login" 
              className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest py-3 px-8 rounded-sm transition-colors shadow-sm"
            >
              REQUEST NEW LINK
            </Link>
          </div>
        ) : (
          /* Valid Session: Password Change Form */
          <>
            {errorMsg && (
              <div className="mb-6 p-4 bg-brand-burgundy/10 border border-brand-burgundy/25 rounded-md flex items-start gap-2.5 text-brand-burgundy text-xs">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg ? (
              <div className="p-6 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-md text-center flex flex-col items-center gap-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 animate-bounce" />
                <div>
                  <h4 className="font-bold text-xs">Password Updated</h4>
                  <p className="text-[11px] text-emerald-700/95 mt-1 leading-relaxed">
                    {successMsg}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
                
                {/* New Password */}
                <div className="flex flex-col gap-1">
                  <label htmlFor="new-password" className="text-[10px] font-sweet text-brand-dark">Choose New Password</label>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-brand-bg border border-brand-border rounded-sm py-2 pl-4 pr-10 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200"
                      placeholder="••••••"
                      minLength={6}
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
                </div>

                {/* Confirm Password */}
                <div className="flex flex-col gap-1">
                  <label htmlFor="confirm-password" className="text-[10px] font-sweet text-brand-dark">Confirm Password</label>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="confirm-password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-brand-bg border border-brand-border rounded-sm py-2 pl-4 pr-10 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy transition-colors duration-200"
                      placeholder="••••••"
                      minLength={6}
                    />
                  </div>
                </div>

                <Interactive hover="scale" tap={true} className="w-full mt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest h-11 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                  >
                    {isSubmitting ? "SAVING..." : "UPDATE PASSWORD"} <Lock className="w-4 h-4" />
                  </button>
                </Interactive>
              </form>
            )}
          </>
        )}

      </Animated>
    </div>
  );
}
