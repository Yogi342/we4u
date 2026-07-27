"use client";

import { useState } from "react";
import { Mail, Phone, Send, Check } from "lucide-react";

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setFormData({ name: "", email: "", message: "" });
      setTimeout(() => setIsSuccess(false), 3000);
    }, 1500);
  };

  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-[800px] mx-auto px-4 md:px-6 animate-fade-in">
        
        {/* Title */}
        <div className="text-center border-b border-brand-border pb-8 mb-10">
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">GET IN TOUCH</span>
          <h1 className="font-serif text-3xl md:text-4xl font-extrabold text-brand-dark mt-1">Contact Us</h1>
          <p className="text-xs text-brand-muted-dark mt-1">Our support team replies in less than 24 hours.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Left Column: Details */}
          <div className="md:col-span-5 flex flex-col gap-6 text-xs text-brand-muted-dark">
            <h2 className="font-serif text-base font-bold text-brand-dark mb-2">Support Channels</h2>
            
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-brand-burgundy" />
              <div>
                <span className="font-bold text-brand-dark block">Email Support</span>
                <a href="mailto:support.we4u@gmail.com" className="hover:underline">support.we4u@gmail.com</a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-brand-burgundy" />
              <div>
                <span className="font-bold text-brand-dark block">WhatsApp Chat</span>
                <a href="https://wa.me/919328685342" target="_blank" rel="noopener noreferrer" className="hover:underline">+91 93286 85342</a>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-brand-burgundy">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </div>
              <div>
                <span className="font-bold text-brand-dark block">Instagram DM</span>
                <a href="https://instagram.com/we4u.studio" target="_blank" rel="noopener noreferrer" className="hover:underline">@we4u.studio</a>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="md:col-span-7 border border-brand-border rounded-md p-6 bg-brand-bg">
            <h2 className="font-serif text-base font-bold text-brand-dark mb-4 pb-2 border-b border-brand-border">Send A Message</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="name" className="text-[10px] font-sweet text-brand-dark">Your Name</label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="bg-brand-bg border border-brand-border rounded-sm py-2 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="email" className="text-[10px] font-sweet text-brand-dark">Email Address</label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="bg-brand-bg border border-brand-border rounded-sm py-2 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="message" className="text-[10px] font-sweet text-brand-dark">Your Message</label>
                <textarea
                  id="message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  className="bg-brand-bg border border-brand-border rounded-sm py-2 px-3 text-xs text-brand-dark focus:outline-none focus:border-brand-burgundy"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isSuccess}
                className={`w-full font-sweet text-[10px] tracking-widest h-11 rounded-sm transition-all duration-200 mt-2 flex items-center justify-center gap-2 shadow-sm ${
                  isSuccess 
                    ? "bg-emerald-600 text-white font-bold" 
                    : "bg-brand-burgundy hover:bg-brand-burgundy/90 text-white"
                }`}
              >
                {isSubmitting ? "SENDING..." : isSuccess ? <><Check className="w-4 h-4" /> SENT SUCCESSFULLY</> : <><Send className="w-3.5 h-3.5" /> SEND MESSAGE</>}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
