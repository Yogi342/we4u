"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown, HelpCircle, Mail, Phone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Animated, Stagger, Interactive } from "@/components/ui/Animated";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  title: string;
  items: FAQItem[];
}

const faqs: FAQCategory[] = [
  {
    title: "SHIPPING & DELIVERY",
    items: [
      {
        question: "How long does shipping take?",
        answer: "For domestic orders, standard shipping takes 3-5 business days. Express shipping takes 1-2 business days. International shipping timeline varies by country but typically takes 7-14 business days.",
      },
      {
        question: "Do you offer free shipping?",
        answer: "Yes, we offer free standard shipping on all orders over $50 (USD) or ₹4,000 (INR). For orders below this threshold, a flat rate of $9.99 or ₹350 is applied.",
      },
      {
        question: "Can I track my shipment?",
        answer: "Absolutely. Once your order is dispatched, you will receive an email with a tracking link. You can also view live delivery progress milestones directly inside your Account Dashboard.",
      },
    ],
  },
  {
    title: "RETURNS & EXCHANGES",
    items: [
      {
        question: "What is your return policy?",
        answer: "We offer a 7-day hassle-free returns policy. Items must be unworn, unwashed, and in their original packaging with tags attached. Return shipping is free for all domestic returns.",
      },
      {
        question: "How do I initiate a return or exchange?",
        answer: "To start a return or exchange, visit the Returns portal or contact our support team at support.we4u@gmail.com. We will send you a pre-paid return shipping label.",
      },
      {
        question: "When will I get my refund?",
        answer: "Refunds are processed within 5-7 business days of receiving the returned item. The refund will be credited back to your original payment method.",
      },
    ],
  },
  {
    title: "SIZING & FIT",
    items: [
      {
        question: "How do I know which size to buy?",
        answer: "Each product detail page contains an interactive sizing guide. Our sizes range from XS to XL. If you are between sizes, we recommend sizing up for a more relaxed fit.",
      },
      {
        question: "Do your clothes shrink after washing?",
        answer: "We pre-shrink our fabrics during the manufacturing process. However, to maintain the structure and longevity of linen or cotton blends, we recommend cold hand washing and line drying.",
      },
    ],
  },
  {
    title: "SECURE PAYMENTS",
    items: [
      {
        question: "What payment methods do you accept?",
        answer: "We accept all major credit/debit cards (Visa, MasterCard, American Express) powered securely by Stripe. We also support regional payments like UPI and NetBanking in India.",
      },
      {
        question: "Is my payment information safe?",
        answer: "Yes, 100%. We utilize Stripe for payment processing. No card details or sensitive billing credentials are ever stored on our servers. All transactions are protected by industry-standard SSL encryption.",
      },
    ],
  },
];

export default function FAQPage() {
  const [openIndexes, setOpenIndexes] = useState<Record<string, boolean>>({});

  const toggleAccordion = (catIdx: number, itemIdx: number) => {
    const key = `${catIdx}-${itemIdx}`;
    setOpenIndexes((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-[800px] mx-auto px-4 md:px-6">
        
        {/* Navigation & Header */}
        <div className="mb-12 text-center">
          <Link href="/" className="inline-flex items-center gap-1.5 text-[10px] font-sweet tracking-wider text-brand-dark hover:text-brand-burgundy transition-colors mb-6">
            <ArrowLeft className="w-3.5 h-3.5" /> BACK TO HOME
          </Link>
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold block mb-1">CUSTOMER SUPPORT</span>
          <h1 className="font-serif text-3xl md:text-4xl font-extrabold text-brand-dark">Frequently Asked Questions</h1>
          <p className="text-xs text-brand-muted-dark mt-2 max-w-md mx-auto leading-relaxed">
            Have questions about orders, shipping, or sizes? Find quick answers here or get in touch with our team.
          </p>
        </div>

        {/* FAQ Accordions */}
        <div className="flex flex-col gap-10">
          {faqs.map((cat, catIdx) => (
            <div key={cat.title} className="flex flex-col gap-3">
              <h2 className="text-[11px] font-sweet tracking-widest text-brand-burgundy border-b border-brand-border pb-2 font-bold mb-2">
                {cat.title}
              </h2>
              
              <div className="flex flex-col gap-3">
                {cat.items.map((item, itemIdx) => {
                  const isOpen = !!openIndexes[`${catIdx}-${itemIdx}`];
                  return (
                    <div 
                      key={itemIdx} 
                      className="border border-brand-border rounded-sm bg-brand-bg overflow-hidden transition-all duration-200"
                    >
                      <button
                        type="button"
                        onClick={() => toggleAccordion(catIdx, itemIdx)}
                        className="w-full py-4 px-5 flex items-center justify-between text-left gap-4 text-xs font-bold text-brand-dark hover:bg-brand-muted/10 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5">
                          <HelpCircle className="w-4 h-4 text-brand-burgundy flex-shrink-0" />
                          {item.question}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-brand-muted-dark transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                          >
                            <div className="px-5 pb-5 pt-1 text-xs text-brand-muted-dark leading-relaxed border-t border-brand-border/40">
                              {item.answer}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Contact Strip */}
        <div className="border-t border-brand-border mt-16 pt-10 text-center flex flex-col items-center gap-6">
          <h3 className="font-serif text-lg font-bold text-brand-dark">Still have questions?</h3>
          <p className="text-xs text-brand-muted-dark max-w-sm leading-relaxed -mt-3">
            Our support representatives are active daily. Chat with us on WhatsApp or drop us an email.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Interactive hover="scale" tap={true}>
              <a 
                href="https://wa.me/919328685342" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center gap-2 border border-brand-border hover:border-brand-burgundy rounded-sm py-2.5 px-6 text-xs text-brand-dark transition-colors duration-150"
              >
                <Phone className="w-4 h-4 text-brand-burgundy" /> CHAT ON WHATSAPP
              </a>
            </Interactive>
            <Interactive hover="scale" tap={true}>
              <a 
                href="mailto:support.we4u@gmail.com" 
                className="flex items-center gap-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-white rounded-sm py-2.5 px-6 text-xs transition-colors duration-150"
              >
                <Mail className="w-4 h-4" /> EMAIL OUR TEAM
              </a>
            </Interactive>
          </div>
        </div>

      </div>
    </div>
  );
}
