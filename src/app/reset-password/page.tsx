"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";
import { Animated, Interactive } from "@/components/ui/Animated";

export default function ResetPasswordPage() {
  const router = useRouter();
  
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      setSuccessMsg("Your password has been reset successfully! Redirecting to login...");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to reset password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-brand-bg min-h-screen py-16 flex items-center justify-center px-4">
      <Animated animation="fadeUp" className="w-full max-w-md bg-brand-bg border border-brand-border rounded-md p-8 shadow-sm">
        <h1 className="font-serif text-2xl font-bold text-brand-dark mb-2 text-center">Reset Password</h1>
        <p className="text-xs text-brand-muted-dark text-center mb-6">Enter your new account password below.</p>

        {errorMsg && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
          <div>
            <label className="text-[10px] font-sweet text-brand-dark tracking-wider block mb-1">NEW PASSWORD</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 border border-brand-border rounded-sm px-3 pr-10 text-xs text-brand-dark focus:border-brand-burgundy outline-hidden"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted-dark hover:text-brand-dark"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-sweet text-brand-dark tracking-wider block mb-1">CONFIRM PASSWORD</label>
            <input
              type={showPassword ? "text" : "password"}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 border border-brand-border rounded-sm px-3 text-xs text-brand-dark focus:border-brand-burgundy outline-hidden"
            />
          </div>

          <Interactive hover="scale" tap={true} className="mt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest h-11 rounded-sm transition-colors shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? "UPDATING PASSWORD..." : "UPDATE PASSWORD"}
            </button>
          </Interactive>
        </form>
      </Animated>
    </div>
  );
}
