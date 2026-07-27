"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowRight, Eye, EyeOff, AlertCircle, ShieldAlert } from "lucide-react";
import { supabaseAdmin as supabase } from "@/lib/supabase/adminClient";
import { Animated, Interactive } from "@/components/ui/Animated";

export default function AdminLoginPage() {
  const router = useRouter();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      // 1. Authenticate with Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setErrors({ form: authError.message });
        setIsSubmitting(false);
        return;
      }

      if (!authData.user) {
        setErrors({ form: "Could not retrieve user session details." });
        setIsSubmitting(false);
        return;
      }

      // 2. Query 'users' table to verify role is 'admin'
      const { data: profile, error: profileError } = await supabase
        .from("users")
        .select("role")
        .eq("id", authData.user.id)
        .maybeSingle();

      if (profileError || !profile || profile.role !== "admin") {
        // Sign out immediately to clear local session
        await supabase.auth.signOut();
        setErrors({ form: "Access Denied: Customer accounts are not authorized to access the admin site." });
        setIsSubmitting(false);
        return;
      }

      // 3. Routing on success
      router.push("/admin");
      router.refresh();
    } catch (err) {
      console.error("Admin Login Error:", err);
      setErrors({ form: "An unexpected error occurred. Please try again." });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#fffbf7] min-h-screen py-16 flex items-center justify-center px-4 text-[#3e2724]">
      <Animated 
        animation="scaleIn" 
        className="max-w-[400px] w-full mx-auto px-6 py-8 border border-brand-border rounded-md bg-[#fffbf7] shadow-sm flex flex-col gap-6"
      >
        <div className="text-center">
          <div className="w-10 h-10 rounded-full bg-brand-burgundy/10 flex items-center justify-center text-brand-burgundy mx-auto mb-3">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <span className="text-[9px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">ADMINISTRATOR PORTAL</span>
          <h1 className="font-serif text-2xl font-extrabold text-[#3e2724] mt-1">Admin Sign In</h1>
          <p className="text-[11px] text-brand-muted-dark mt-1 leading-relaxed">
            Authorized admin accounts only. Storefront visitors should use the main site login.
          </p>
        </div>

        {errors.form && (
          <div className="p-4 bg-brand-burgundy/10 border border-brand-burgundy/25 rounded-md flex items-start gap-2.5 text-brand-burgundy text-xs">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{errors.form}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          {/* Email */}
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-[10px] font-sweet text-[#3e2724]">Admin Email</label>
            <div className="relative flex items-center">
              <input
                type="email"
                id="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full bg-[#fffbf7] border rounded-sm py-2 pl-4 pr-10 text-xs text-[#3e2724] focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
                  errors.email ? "border-brand-burgundy" : "border-brand-border"
                }`}
                placeholder="admin@we4u.com"
              />
              <Mail className="w-4 h-4 text-brand-muted-dark opacity-60 absolute right-3" />
            </div>
            {errors.email && <span className="text-[9px] text-brand-burgundy mt-0.5 font-medium">{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <label htmlFor="password" className="text-[10px] font-sweet text-[#3e2724]">Password</label>
            <div className="relative flex items-center">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full bg-[#fffbf7] border rounded-sm py-2 pl-4 pr-10 text-xs text-[#3e2724] focus:outline-none focus:border-brand-burgundy transition-colors duration-200 ${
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
            {errors.password && <span className="text-[9px] text-brand-burgundy mt-0.5 font-medium">{errors.password}</span>}
          </div>

          <Interactive hover="scale" tap={true} className="w-full mt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest h-11 rounded-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 font-bold"
            >
              {isSubmitting ? "AUTHENTICATING..." : "ENTER DASHBOARD"} <ArrowRight className="w-4 h-4" />
            </button>
          </Interactive>
        </form>
      </Animated>
    </div>
  );
}
