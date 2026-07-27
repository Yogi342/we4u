export default function PrivacyPage() {
  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-[700px] mx-auto px-4 md:px-6 flex flex-col gap-6 text-xs text-brand-muted-dark leading-relaxed animate-fade-in">
        
        {/* Title */}
        <div className="text-center border-b border-brand-border pb-6 mb-4">
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">LEGAL AGREEMENTS</span>
          <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1">Privacy Policy</h1>
          <p className="text-[10px] font-sweet mt-1">LAST UPDATED: JULY 2026</p>
        </div>

        <p>
          At WE4U, accessible from https://we4u.online/, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by WE4U and how we use it.
        </p>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">Information We Collect</h2>
        <p>
          We collect personal identification information from users when they visit our site, register an account, place an order, or subscribe to our newsletter. This includes:
        </p>
        <ul className="list-disc pl-5 flex flex-col gap-1.5 mt-1">
          <li>Contact details (Name, Email Address, Phone Number).</li>
          <li>Shipping and Billing addresses.</li>
          <li>Basic transactional data and billing credentials (processed securely via Stripe).</li>
        </ul>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">How We Use Your Information</h2>
        <p>
          We use the information we collect in various ways, including to:
        </p>
        <ul className="list-disc pl-5 flex flex-col gap-1.5 mt-1">
          <li>Provide, operate, and maintain our website and services.</li>
          <li>Process transactions and send shipment notifications.</li>
          <li>Understand and analyze how you use our website to improve UX.</li>
          <li>Communicate with you for customer support and promotional news.</li>
        </ul>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">Data Security</h2>
        <p>
          We implement a variety of security measures (such as SSL encryption, Row Level Security, and httpOnly cookies) to maintain the safety of your personal information. All transaction details are processed through secure gateway providers and are not stored or processed on our servers.
        </p>
      </div>
    </div>
  );
}
