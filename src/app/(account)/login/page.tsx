"use client";

import { useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowRight, Eye, EyeOff, AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Animated, Interactive } from "@/components/ui/Animated";

export default function LoginPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const router = useRouter();
  const resolvedParams = use(searchParams);
  const redirectTo = resolvedParams.redirect || "/account";
  const { login, recoverPassword } = useAuth();
  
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
      await login(email, password);
      router.push(redirectTo);
    } catch (err: any) {
      setErrors({ form: err.message || "Invalid email or password." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError("");
    setResetSuccess(false);

    if (!resetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
      setResetError("Please enter a valid email address.");
      return;
    }

    setIsSubmittingReset(true);
    try {
      await recoverPassword(resetEmail);
      setResetSuccess(true);
    } catch (err: any) {
      setResetError(err.message || "Failed to send reset link.");
    } finally {
      setIsSubmittingReset(false);
    }
  };

  return (
    <div className="bg-brand-bg min-h-screen py-16 flex items-center justify-center px-4">
      <Animated animation="fadeUp" className="w-full max-w-md bg-brand-bg border border-brand-border rounded-md p-8 shadow-sm">
        
        {!isForgotPassword ? (
          <>
            <h1 className="font-serif text-2xl font-bold text-brand-dark mb-2 text-center">Shopify Customer Login</h1>
            <p className="text-xs text-brand-muted-dark text-center mb-6">Sign in to your WE4U account powered by Shopify.</p>

            {errors.form && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errors.form}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div>
                <label className="text-[10px] font-sweet text-brand-dark tracking-wider block mb-1">EMAIL ADDRESS</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 border border-brand-border rounded-sm px-3 pl-9 text-xs text-brand-dark focus:border-brand-burgundy outline-hidden"
                  />
                  <Mail className="w-4 h-4 text-brand-muted-dark absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
                {errors.email && <span className="text-[10px] text-rose-600 mt-1 block">{errors.email}</span>}
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[10px] font-sweet text-brand-dark tracking-wider">PASSWORD</label>
                  <button
                    type="button"
                    onClick={() => setIsForgotPassword(true)}
                    className="text-[9px] font-sweet text-brand-burgundy hover:underline"
                  >
                    FORGOT PASSWORD?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 border border-brand-border rounded-sm px-3 pl-9 pr-10 text-xs text-brand-dark focus:border-brand-burgundy outline-hidden"
                  />
                  <Lock className="w-4 h-4 text-brand-muted-dark absolute left-3 top-1/2 -translate-y-1/2" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted-dark hover:text-brand-dark"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <span className="text-[10px] text-rose-600 mt-1 block">{errors.password}</span>}
              </div>

              <Interactive hover="scale" tap={true} className="mt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest h-11 rounded-sm flex items-center justify-center gap-2 shadow-xs transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "AUTHENTICATING..." : "SIGN IN"} <ArrowRight className="w-4 h-4" />
                </button>
              </Interactive>
            </form>

            <div className="text-center mt-6 text-xs text-brand-muted-dark border-t border-brand-border pt-4">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="text-brand-burgundy font-bold hover:underline">
                Register here
              </Link>
            </div>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setIsForgotPassword(false)}
              className="flex items-center gap-1 text-[10px] font-sweet tracking-wider text-brand-dark hover:text-brand-burgundy mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> BACK TO LOGIN
            </button>

            <h1 className="font-serif text-2xl font-bold text-brand-dark mb-2 text-center">Reset Password</h1>
            <p className="text-xs text-brand-muted-dark text-center mb-6">Enter your email address to receive a Shopify password recovery link.</p>

            {resetError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{resetError}</span>
              </div>
            )}

            {resetSuccess && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>Shopify password recovery link sent! Check your inbox.</span>
              </div>
            )}

            <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
              <div>
                <label className="text-[10px] font-sweet text-brand-dark tracking-wider block mb-1">EMAIL ADDRESS</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 border border-brand-border rounded-sm px-3 pl-9 text-xs text-brand-dark focus:border-brand-burgundy outline-hidden"
                  />
                  <Mail className="w-4 h-4 text-brand-muted-dark absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <Interactive hover="scale" tap={true} className="mt-2">
                <button
                  type="submit"
                  disabled={isSubmittingReset}
                  className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest h-11 rounded-sm flex items-center justify-center gap-2 shadow-xs transition-colors disabled:opacity-50"
                >
                  {isSubmittingReset ? "SENDING LINK..." : "SEND RECOVERY LINK"}
                </button>
              </Interactive>
            </form>
          </>
        )}

      </Animated>
    </div>
  );
}
