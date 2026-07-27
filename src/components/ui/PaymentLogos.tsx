import React from "react";

export function PaypalLogo({ className = "h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 124 33" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M46.211 6.749h-6.839a.95.95 0 00-.939.802l-4.528 28.704a.633.633 0 00.626.732h3.504a.95.95 0 00.939-.802l1.29-8.181a.95.95 0 01.939-.802h2.244c4.664 0 7.37-2.256 8.077-6.746.311-1.974-.037-3.488-1.04-4.52-1.077-1.11-2.905-1.687-5.273-1.687zm.707 6.452c-.378 2.47-2.316 2.47-4.148 2.47h-1.579l.995-6.304h1.579c1.233 0 2.404 0 3.01.705.419.489.51 1.258.143 3.129z" fill="#003087"/>
      <path d="M68.854 13.2h-3.437a.95.95 0 00-.939.802l-.184 1.168h-.272c-.782-1.258-2.673-1.687-4.573-1.687-4.269 0-7.915 3.232-8.625 7.742-.361 2.278.148 4.417 1.396 5.867 1.166 1.353 2.871 1.942 4.796 1.942 3.42 0 5.289-2.196 5.289-2.196l-.182 1.157a.633.633 0 00.625.732h3.124a.95.95 0 00.939-.802l2.361-14.925a.633.633 0 00-.626-.732zm-5.061 7.64c-.382 2.308-2.176 3.864-4.407 3.864-1.25 0-2.21-.43-2.705-1.21-.497-.783-.557-1.848-.172-3.003.38-2.261 2.227-3.864 4.428-3.864 1.229 0 2.186.425 2.684 1.2.498.777.553 1.834.172 3.013z" fill="#003087"/>
      <path d="M89.371 13.2h-3.437a.95.95 0 00-.939.802l-.184 1.168h-.273c-.781-1.258-2.672-1.687-4.572-1.687-4.27 0-7.916 3.232-8.626 7.742-.361 2.278.148 4.417 1.396 5.867 1.166 1.353 2.871 1.942 4.796 1.942 3.42 0 5.289-2.196 5.289-2.196l-.182 1.157a.633.633 0 00.625.732h3.125a.95.95 0 00.939-.802l2.36-14.925a.633.633 0 00-.626-.732zm-5.061 7.64c-.382 2.308-2.176 3.864-4.407 3.864-1.25 0-2.21-.43-2.705-1.21-.497-.783-.557-1.848-.172-3.003.38-2.261 2.227-3.864 4.428-3.864 1.229 0 2.186.425 2.684 1.2.498.777.553 1.834.172 3.013z" fill="#003087"/>
      <path d="M23.957 6.749h-6.839a.95.95 0 00-.939.802L11.65 36.255a.633.633 0 00.626.732h3.766a.95.95 0 00.939-.802l2.457-15.586a.95.95 0 01.939-.802h2.244c4.664 0 7.37-2.256 8.077-6.746.311-1.974-.037-3.488-1.04-4.52-1.077-1.11-2.905-1.687-5.273-1.687zm.707 6.452c-.378 2.47-2.316 2.47-4.148 2.47h-1.579l.995-6.304h1.579c1.233 0 2.404 0 3.01.705.419.489.51 1.258.143 3.129z" fill="#003087"/>
      <path d="M12.915 2.052L7.382 37.057a.633.633 0 00.626.732h3.642a.95.95 0 00.939-.802l4.528-28.704a.95.95 0 00-.939-.802H13.34a.428.428 0 00-.425.571z" fill="#0079C1"/>
      <path d="M96.082 13.2h-3.551a.95.95 0 00-.939.802l-4.528 28.704a.633.633 0 00.626.732h3.504a.95.95 0 00.939-.802l1.29-8.181a.95.95 0 01.939-.802h2.244c4.664 0 7.37-2.256 8.077-6.746.311-1.974-.037-3.488-1.04-4.52-1.077-1.11-2.905-1.687-5.273-1.687zm.707 6.452c-.378 2.47-2.316 2.47-4.148 2.47h-1.579l.995-6.304h1.579c1.233 0 2.404 0 3.01.705.419.489.51 1.258.143 3.129z" fill="#00457C"/>
      <path d="M109.915 13.2h-3.642a.95.95 0 00-.939.802l-4.528 28.704a.633.633 0 00.626.732h3.504a.95.95 0 00.939-.802l4.528-28.704a.633.633 0 00-.488-.732z" fill="#0079C1"/>
    </svg>
  );
}

export function RazorpayLogo({ className = "h-5" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1.5 font-sans font-black tracking-tight text-[#072654] ${className}`}>
      <svg className="w-5 h-5 text-[#0c2340]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M22.43 2.73L10.07 15.09l-3.32-3.32L0 18.53l3.32 3.32 6.75-6.75 3.32 3.32L24 6.05z" fill="#0C2340"/>
        <path d="M14.5 2.73l-4.43 4.43 3.32 3.32 4.43-4.43z" fill="#3395FF"/>
      </svg>
      <span className="text-sm font-extrabold tracking-tight text-[#072654]">Razorpay</span>
    </div>
  );
}

export function StripeLogo({ className = "h-5" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1 font-sans font-bold text-[#635bff] ${className}`}>
      <span className="text-base font-extrabold tracking-tight text-[#635bff]">stripe</span>
    </div>
  );
}

export function CardNetworkBadges() {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {/* Visa */}
      <span className="px-2 py-0.5 bg-blue-900 text-white font-extrabold text-[9px] rounded italic tracking-wider">
        VISA
      </span>
      {/* Mastercard */}
      <span className="px-2 py-0.5 bg-stone-900 text-amber-500 font-extrabold text-[9px] rounded tracking-wider flex items-center gap-0.5">
        <span className="w-2 h-2 rounded-full bg-red-500 inline-block -mr-1"></span>
        <span className="w-2 h-2 rounded-full bg-amber-400 inline-block"></span>
      </span>
      {/* Amex */}
      <span className="px-2 py-0.5 bg-sky-700 text-white font-bold text-[8px] rounded tracking-wider">
        AMEX
      </span>
      {/* Discover */}
      <span className="px-2 py-0.5 bg-orange-600 text-white font-bold text-[8px] rounded tracking-wider">
        DISCOVER
      </span>
    </div>
  );
}

export function UpiBadges() {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <span className="px-1.5 py-0.5 bg-stone-100 border border-stone-300 text-stone-700 font-bold text-[8px] rounded">
        Google Pay
      </span>
      <span className="px-1.5 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-[8px] rounded">
        PhonePe
      </span>
      <span className="px-1.5 py-0.5 bg-sky-50 border border-sky-200 text-sky-700 font-bold text-[8px] rounded">
        Paytm
      </span>
      <span className="px-1.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[8px] rounded">
        UPI ID
      </span>
    </div>
  );
}
