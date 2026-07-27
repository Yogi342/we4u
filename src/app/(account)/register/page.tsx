"use client";

import { useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, User, ArrowRight, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Animated, Interactive } from "@/components/ui/Animated";

export default function RegisterPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const router = useRouter();
  const resolvedParams = use(searchParams);
  const redirectTo = resolvedParams.redirect || "/account";
  const { register } = useAuth();
  
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const tempErrors: Record<string, string> = {};

    if (!firstName) tempErrors.firstName = "First name is required.";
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
      await register(email, password, firstName, lastName || "");
      router.push(redirectTo);
    } catch (err: any) {
      setErrors({ form: err.message || "Failed to create Shopify customer account." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-brand-bg min-h-screen py-16 flex items-center justify-center px-4">
      <Animated animation="fadeUp" className="w-full max-w-md bg-brand-bg border border-brand-border rounded-md p-8 shadow-sm">
        <h1 className="font-serif text-2xl font-bold text-brand-dark mb-2 text-center">Create Shopify Account</h1>
        <p className="text-xs text-brand-muted-dark text-center mb-6">Join the WE4U community for exclusive rewards and fast checkout.</p>

        {errors.form && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errors.form}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-sweet text-brand-dark tracking-wider block mb-1">FIRST NAME</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Jane"
                  className="w-full h-11 border border-brand-border rounded-sm px-3 pl-8 text-xs text-brand-dark focus:border-brand-burgundy outline-hidden"
                />
                <User className="w-3.5 h-3.5 text-brand-muted-dark absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
              {errors.firstName && <span className="text-[10px] text-rose-600 mt-1 block">{errors.firstName}</span>}
            </div>

            <div>
              <label className="text-[10px] font-sweet text-brand-dark tracking-wider block mb-1">LAST NAME</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Doe"
                className="w-full h-11 border border-brand-border rounded-sm px-3 text-xs text-brand-dark focus:border-brand-burgundy outline-hidden"
              />
            </div>
          </div>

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
            <label className="text-[10px] font-sweet text-brand-dark tracking-wider block mb-1">PASSWORD</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 border border-brand-border rounded-sm px-3 pl-9 text-xs text-brand-dark focus:border-brand-burgundy outline-hidden"
              />
              <Lock className="w-4 h-4 text-brand-muted-dark absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
            {errors.password && <span className="text-[10px] text-rose-600 mt-1 block">{errors.password}</span>}
          </div>

          <div>
            <label className="text-[10px] font-sweet text-brand-dark tracking-wider block mb-1">CONFIRM PASSWORD</label>
            <div className="relative">
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 border border-brand-border rounded-sm px-3 pl-9 text-xs text-brand-dark focus:border-brand-burgundy outline-hidden"
              />
              <Lock className="w-4 h-4 text-brand-muted-dark absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
            {errors.confirmPassword && <span className="text-[10px] text-rose-600 mt-1 block">{errors.confirmPassword}</span>}
          </div>

          <Interactive hover="scale" tap={true} className="mt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-sweet text-[10px] tracking-widest h-11 rounded-sm flex items-center justify-center gap-2 shadow-xs transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "CREATING ACCOUNT..." : "CREATE SHOPIFY ACCOUNT"} <ArrowRight className="w-4 h-4" />
            </button>
          </Interactive>
        </form>

        <div className="text-center mt-6 text-xs text-brand-muted-dark border-t border-brand-border pt-4">
          Already have an account?{" "}
          <Link href="/login" className="text-brand-burgundy font-bold hover:underline">
            Login here
          </Link>
        </div>
      </Animated>
    </div>
  );
}
