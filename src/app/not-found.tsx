import Link from "next/link";
import { ArrowRight, HelpCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="bg-brand-bg min-h-[70vh] flex items-center justify-center py-16">
      <div className="max-w-[450px] mx-auto px-6 text-center flex flex-col items-center gap-5 border border-brand-border rounded-md p-8 bg-brand-bg shadow-sm">
        <HelpCircle className="w-12 h-12 text-brand-burgundy animate-pulse" />
        <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">ERROR 404</span>
        <h1 className="font-serif text-3xl font-extrabold text-brand-dark">Page Not Found</h1>
        <p className="text-xs text-brand-muted-dark leading-relaxed">
          The page you are looking for doesn&apos;t exist, has been temporarily removed, or the link you followed was incorrect.
        </p>
        <div className="w-full border-t border-brand-border pt-6 mt-2 flex flex-col gap-3">
          <Link 
            href="/" 
            className="bg-brand-burgundy text-white text-[10px] font-sweet tracking-widest py-3.5 w-full rounded-sm hover:bg-brand-burgundy/90 transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            RETURN HOME <ArrowRight className="w-4 h-4" />
          </Link>
          <Link 
            href="/collections" 
            className="border border-brand-border hover:border-brand-burgundy text-brand-dark text-[10px] font-sweet tracking-widest py-3.5 w-full rounded-sm transition-all"
          >
            SHOP LATEST ARRIVALS
          </Link>
        </div>
      </div>
    </div>
  );
}
