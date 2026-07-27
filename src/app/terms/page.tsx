export default function TermsPage() {
  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-[700px] mx-auto px-4 md:px-6 flex flex-col gap-6 text-xs text-brand-muted-dark leading-relaxed animate-fade-in">
        
        {/* Title */}
        <div className="text-center border-b border-brand-border pb-6 mb-4">
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">LEGAL AGREEMENTS</span>
          <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1">Terms & Conditions</h1>
          <p className="text-[10px] font-sweet mt-1">LAST UPDATED: JULY 2026</p>
        </div>

        <p>
          Welcome to WE4U. These terms and conditions outline the rules and regulations for the use of WE4U&apos;s Website, located at https://we4u.online/.
        </p>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">Intellectual Property</h2>
        <p>
          Unless otherwise stated, WE4U owns the intellectual property rights for all material on WE4U. All intellectual property rights are reserved. You may access this from WE4U for your own personal use subjected to restrictions set in these terms and conditions.
        </p>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">Product Information & Pricing</h2>
        <p>
          We strive to be as accurate as possible with product listings, descriptions, sizing charts, and prices. However, we do not warrant that product descriptions or other content of this site are completely error-free. We reserve the right to cancel orders and refund transactions in the event of pricing mistakes.
        </p>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">Limitation of Liability</h2>
        <p>
          In no event shall WE4U, nor any of its officers, directors and employees, be held liable for anything arising out of or in any way connected with your use of this Website. WE4U shall not be held liable for any indirect, consequential or special liability arising out of your use of this Website.
        </p>
      </div>
    </div>
  );
}
