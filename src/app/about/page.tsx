"use client";

import Link from "next/link";
import Image from "next/image";
import { 
  Award, 
  ShieldCheck, 
  Heart, 
  Users, 
  Truck, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Globe, 
  Star, 
  Scissors,
  Smile
} from "lucide-react";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";

export default function AboutPage() {
  return (
    <div className="bg-brand-bg min-h-screen pb-20">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#faf4ee] pt-12 pb-16 md:py-24 border-b border-brand-border/60">
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Hero Text */}
            <div className="lg:col-span-7 flex flex-col gap-6 text-left">
              <Animated animation="fadeDown">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-burgundy/10 text-brand-burgundy font-sweet text-[10px] font-bold tracking-[0.25em]">
                  <Sparkles className="w-3.5 h-3.5" />
                  BORN WITH PASSION • LOVED EVERYWHERE
                </span>
              </Animated>

              <Animated animation="fadeUp" delay={0.1}>
                <h1 className="font-serif text-3xl md:text-5xl lg:text-6xl font-extrabold text-brand-dark leading-[1.15] tracking-tight">
                  Designed for Life’s Most <br className="hidden sm:inline" />
                  <span className="italic font-normal text-brand-burgundy">Memorable Moments</span>
                </h1>
              </Animated>

              <Animated animation="fadeUp" delay={0.2}>
                <p className="text-xs md:text-sm text-brand-muted-dark leading-relaxed max-w-xl">
                  WE4U was created with a simple mission: to design versatile, fashion-forward pieces that make every woman feel effortlessly chic, confident, and celebrated — from weekend brunches to golden hour celebrations.
                </p>
              </Animated>

              <Animated animation="fadeUp" delay={0.3}>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link href="/dresses" className="inline-flex items-center gap-2 px-6 py-3 bg-brand-burgundy text-white text-xs font-semibold rounded-full hover:bg-brand-burgundy/90 transition-all shadow-sm">
                    Explore New Arrivals
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link href="/contact" className="inline-flex items-center gap-2 px-6 py-3 border border-brand-dark/20 text-brand-dark text-xs font-semibold rounded-full hover:bg-brand-dark hover:text-white transition-all">
                    Get in Touch
                  </Link>
                </div>
              </Animated>
            </div>

            {/* Hero Image Card */}
            <div className="lg:col-span-5 relative">
              <Animated animation="zoomIn" delay={0.2}>
                <div className="relative rounded-2xl overflow-hidden shadow-xl border-4 border-white aspect-[3/4] bg-stone-100">
                  <Image
                    src="/assets/images/about/hero.png"
                    alt="WE4U Fashion Editorial"
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover object-top hover:scale-105 transition-transform duration-700"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/40 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-md p-4 rounded-xl border border-white/60 shadow-lg flex items-center justify-between">
                    <div>
                      <p className="font-serif text-sm font-bold text-brand-dark">The Signature Edit</p>
                      <p className="text-[10px] text-brand-muted-dark">Hand-cut linen & evening silhouettes</p>
                    </div>
                    <span className="text-[10px] font-sweet text-brand-burgundy font-bold">EST. 2024</span>
                  </div>
                </div>
              </Animated>
            </div>

          </div>
        </div>
      </section>


      {/* 2. BRAND STATS BAR */}
      <section className="bg-brand-dark text-white py-8 border-y border-brand-dark">
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <Stagger staggerChildren={0.1} className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-x-0 md:divide-x divide-white/10">
            <Animated animation="fadeUp" className="p-2">
              <span className="block font-serif text-2xl md:text-3xl font-extrabold text-white">50,000+</span>
              <span className="text-[10px] font-sweet tracking-widest text-white/70">HAPPY WOMEN STYLED</span>
            </Animated>
            <Animated animation="fadeUp" className="p-2">
              <span className="block font-serif text-2xl md:text-3xl font-extrabold text-white">100%</span>
              <span className="text-[10px] font-sweet tracking-widest text-white/70">IN-HOUSE FIT CHECKED</span>
            </Animated>
            <Animated animation="fadeUp" className="p-2">
              <span className="block font-serif text-2xl md:text-3xl font-extrabold text-white">4.9 ★</span>
              <span className="text-[10px] font-sweet tracking-widest text-white/70">AVERAGE CUSTOMER RATING</span>
            </Animated>
            <Animated animation="fadeUp" className="p-2">
              <span className="block font-serif text-2xl md:text-3xl font-extrabold text-white">WORLDWIDE</span>
              <span className="text-[10px] font-sweet tracking-widest text-white/70">EXPRESS SHIPPING</span>
            </Animated>
          </Stagger>
        </div>
      </section>


      {/* 3. OUR STORY SECTION (Split layout) */}
      <section className="py-16 md:py-24 max-w-6xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          
          {/* Story Image */}
          <div className="md:col-span-6 order-2 md:order-1">
            <Animated animation="fadeRight">
              <div className="relative rounded-2xl overflow-hidden shadow-lg border border-brand-border aspect-[4/5] bg-stone-100">
                <Image
                  src="/assets/images/about/story.png"
                  alt="WE4U Studio & Design Craft"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </Animated>
          </div>

          {/* Story Content */}
          <div className="md:col-span-6 flex flex-col gap-5 order-1 md:order-2">
            <Animated animation="fadeLeft">
              <span className="text-[10px] font-sweet tracking-[0.25em] text-brand-burgundy font-bold">OUR JOURNEY</span>
              <h2 className="font-serif text-2xl md:text-4xl font-extrabold text-brand-dark leading-tight mt-1">
                From a Passion Project to a Global Destination
              </h2>
            </Animated>

            <Animated animation="fadeLeft" delay={0.1}>
              <div className="space-y-4 text-xs md:text-sm text-brand-muted-dark leading-relaxed">
                <p>
                  WE4U was born out of a simple, heartfelt realization: women shouldn’t have to choose between expensive designer labels and flimsy fast-fashion. We wanted to create pieces that feel like custom luxury — flattering cuts, rich breathable fabrics, and effortless elegance — at prices that make dressing up a joy.
                </p>
                <p>
                  What started in 2024 as a tightly curated capsule of linen dresses and silk coordinates quickly grew into a vibrant community. Driven by word-of-mouth recommendations and shared love for life’s milestone events, WE4U has expanded across borders while staying true to our boutique heart.
                </p>
                <p>
                  Every piece in our line is designed with real women in mind — crafted to fit seamlessly into your life, whether you’re celebrating a wedding, jet-setting on vacation, or creating memories with friends.
                </p>
              </div>
            </Animated>

            <Animated animation="fadeLeft" delay={0.2}>
              <div className="pt-4 border-t border-brand-border/80 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-brand-burgundy/10 flex items-center justify-center text-brand-burgundy">
                  <Heart className="w-5 h-5 fill-brand-burgundy/20" />
                </div>
                <div>
                  <p className="font-serif text-xs font-bold text-brand-dark">Aussie Born. Loved Everywhere.</p>
                  <p className="text-[10px] text-brand-muted-dark">Designed by women, dedicated to you.</p>
                </div>
              </div>
            </Animated>
          </div>

        </div>
      </section>


      {/* 4. BRAND PILLARS / PHILOSOPHY GRID */}
      <section className="bg-[#f8f2eb] py-16 md:py-24 border-y border-brand-border/60">
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <Animated animation="fadeDown">
              <span className="text-[10px] font-sweet tracking-[0.25em] text-brand-burgundy font-bold">OUR PHILOSOPHY</span>
              <h2 className="font-serif text-2xl md:text-4xl font-extrabold text-brand-dark mt-1">
                The Four Pillars of WE4U
              </h2>
              <p className="text-xs text-brand-muted-dark mt-2">
                Guiding every design, seam, stitch, and customer experience we create.
              </p>
            </Animated>
          </div>

          <Stagger staggerChildren={0.12} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Pillar 1 */}
            <Interactive hover="card">
              <Animated animation="fadeUp" className="h-full bg-white p-7 rounded-2xl border border-brand-border flex flex-col gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-700">
                  <Smile className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-base font-bold text-brand-dark">Modern Femininity</h3>
                <p className="text-xs text-brand-muted-dark leading-relaxed">
                  Silhouettes designed to flatter every body type. We focus on soft drapes, cinched waists, and versatile necklines that celebrate your natural beauty.
                </p>
              </Animated>
            </Interactive>

            {/* Pillar 2 */}
            <Interactive hover="card">
              <Animated animation="fadeUp" className="h-full bg-white p-7 rounded-2xl border border-brand-border flex flex-col gap-4">
                <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-brand-burgundy">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-base font-bold text-brand-dark">Accessible Luxury</h3>
                <p className="text-xs text-brand-muted-dark leading-relaxed">
                  Runway quality without traditional retail markups. Direct-to-consumer pricing means premium craftsmanship is always within reach.
                </p>
              </Animated>
            </Interactive>

            {/* Pillar 3 */}
            <Interactive hover="card">
              <Animated animation="fadeUp" className="h-full bg-white p-7 rounded-2xl border border-brand-border flex flex-col gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700">
                  <Scissors className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-base font-bold text-brand-dark">Quality & Touch</h3>
                <p className="text-xs text-brand-muted-dark leading-relaxed">
                  We hand-select breathable linen blends, smooth satin, and soft cotton knits so your garments feel just as incredible as they look.
                </p>
              </Animated>
            </Interactive>

            {/* Pillar 4 */}
            <Interactive hover="card">
              <Animated animation="fadeUp" className="h-full bg-white p-7 rounded-2xl border border-brand-border flex flex-col gap-4">
                <div className="w-12 h-12 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-700">
                  <Globe className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-base font-bold text-brand-dark">Community First</h3>
                <p className="text-xs text-brand-muted-dark leading-relaxed">
                  Inspired by our global family of fashion lovers. We listen to customer feedback continuously to refine fits and launch new favorites.
                </p>
              </Animated>
            </Interactive>

          </Stagger>

        </div>
      </section>


      {/* 5. COMMUNITY & LIFESTYLE HIGHLIGHT */}
      <section className="py-16 md:py-24 max-w-6xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          
          {/* Text Left */}
          <div className="md:col-span-6 flex flex-col gap-5">
            <Animated animation="fadeRight">
              <span className="text-[10px] font-sweet tracking-[0.25em] text-brand-burgundy font-bold">JOIN THE MOVEMENT</span>
              <h2 className="font-serif text-2xl md:text-4xl font-extrabold text-brand-dark leading-tight mt-1">
                Women-First. Styled for Your Best Moments.
              </h2>
            </Animated>

            <Animated animation="fadeRight" delay={0.1}>
              <p className="text-xs md:text-sm text-brand-muted-dark leading-relaxed">
                Whether you’re stepping into a wedding as a guest, dressing for an outdoor brunch, or building your holiday wardrobe, WE4U is here to elevate your style story.
              </p>
            </Animated>

            <Animated animation="fadeRight" delay={0.2}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white border border-brand-border">
                  <CheckCircle2 className="w-5 h-5 text-brand-burgundy shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-serif text-xs font-bold text-brand-dark">Versatile Styling</h4>
                    <p className="text-[10px] text-brand-muted-dark">Dress up with heels or down with flats.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg bg-white border border-brand-border">
                  <CheckCircle2 className="w-5 h-5 text-brand-burgundy shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-serif text-xs font-bold text-brand-dark">Real Size Testing</h4>
                    <p className="text-[10px] text-brand-muted-dark">Consistent, comfortable fit guarantee.</p>
                  </div>
                </div>
              </div>
            </Animated>

            <Animated animation="fadeRight" delay={0.3}>
              <div className="p-4 bg-brand-burgundy/5 rounded-xl border border-brand-burgundy/20">
                <blockquote className="font-serif italic text-xs md:text-sm text-brand-dark">
                  "Fashion is about expressing who you are with confidence and ease. Every dress we create is a invitation to shine."
                </blockquote>
              </div>
            </Animated>
          </div>

          {/* Image Right */}
          <div className="md:col-span-6">
            <Animated animation="fadeLeft">
              <div className="relative rounded-2xl overflow-hidden shadow-lg border border-brand-border aspect-[4/3] bg-stone-100">
                <Image
                  src="/assets/images/about/community.png"
                  alt="WE4U Styled Women"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </Animated>
          </div>

        </div>
      </section>


      {/* 6. TRUST & GUARANTEE GRID */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 py-10">
        <div className="bg-white rounded-2xl p-8 md:p-12 border border-brand-border shadow-sm">
          <div className="text-center max-w-lg mx-auto mb-10">
            <span className="text-[10px] font-sweet tracking-[0.25em] text-brand-burgundy font-bold">OUR COMMITMENT</span>
            <h3 className="font-serif text-xl md:text-2xl font-bold text-brand-dark mt-1">The WE4U Trust Guarantee</h3>
          </div>

          <Stagger staggerChildren={0.1} className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            
            <div className="flex flex-col items-center text-center gap-2">
              <div className="w-10 h-10 rounded-full bg-brand-burgundy/10 flex items-center justify-center text-brand-burgundy mb-1">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-xs font-bold text-brand-dark">Secure Payments</h4>
              <p className="text-[10px] text-brand-muted-dark leading-relaxed">256-bit SSL encryption on all checkouts.</p>
            </div>

            <div className="flex flex-col items-center text-center gap-2">
              <div className="w-10 h-10 rounded-full bg-brand-burgundy/10 flex items-center justify-center text-brand-burgundy mb-1">
                <Truck className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-xs font-bold text-brand-dark">Tracked Orders</h4>
              <p className="text-[10px] text-brand-muted-dark leading-relaxed">Real-time express shipping updates.</p>
            </div>

            <div className="flex flex-col items-center text-center gap-2">
              <div className="w-10 h-10 rounded-full bg-brand-burgundy/10 flex items-center justify-center text-brand-burgundy mb-1">
                <Heart className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-xs font-bold text-brand-dark">7-Day Easy Returns</h4>
              <p className="text-[10px] text-brand-muted-dark leading-relaxed">Hassle-free return policy upon delivery.</p>
            </div>

            <div className="flex flex-col items-center text-center gap-2">
              <div className="w-10 h-10 rounded-full bg-brand-burgundy/10 flex items-center justify-center text-brand-burgundy mb-1">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-xs font-bold text-brand-dark">Quality Checked</h4>
              <p className="text-[10px] text-brand-muted-dark leading-relaxed">Double-inspected seams, zippers & lining.</p>
            </div>

            <div className="flex flex-col items-center text-center gap-2">
              <div className="w-10 h-10 rounded-full bg-brand-burgundy/10 flex items-center justify-center text-brand-burgundy mb-1">
                <Users className="w-5 h-5" />
              </div>
              <h4 className="font-serif text-xs font-bold text-brand-dark">Styling Support</h4>
              <p className="text-[10px] text-brand-muted-dark leading-relaxed">Real human assistance on WhatsApp & Chat.</p>
            </div>

          </Stagger>
        </div>
      </section>


      {/* 7. CALL TO ACTION BANNER */}
      <section className="max-w-6xl mx-auto px-4 md:px-8 mt-12">
        <div className="relative rounded-3xl overflow-hidden bg-brand-dark text-white p-10 md:p-16 text-center shadow-xl">
          <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center gap-5">
            <span className="text-[10px] font-sweet tracking-[0.25em] text-amber-300 font-bold">READY TO SHINE?</span>
            <h2 className="font-serif text-3xl md:text-5xl font-extrabold text-white leading-tight">
              Discover Your Next Favorite Outfit
            </h2>
            <p className="text-xs md:text-sm text-white/80 leading-relaxed">
              Explore our latest collection of dresses, coordinates, and resort wear crafted for life’s best moments.
            </p>
            <div className="flex flex-wrap justify-center items-center gap-4 pt-2">
              <Link href="/dresses" className="px-8 py-3.5 bg-brand-burgundy hover:bg-brand-burgundy/90 text-white font-semibold text-xs rounded-full transition-all shadow-lg hover:shadow-brand-burgundy/30">
                Shop New Collection
              </Link>
              <Link href="/search" className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-full transition-all border border-white/20">
                Browse All Styles
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
