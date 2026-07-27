export default function ReturnsPolicyPage() {
  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-[700px] mx-auto px-4 md:px-6 flex flex-col gap-6 text-xs text-brand-muted-dark leading-relaxed animate-fade-in">
        
        {/* Title */}
        <div className="text-center border-b border-brand-border pb-6 mb-4">
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">CUSTOMER SUPPORT</span>
          <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1">Refund & Returns Policy</h1>
          <p className="text-[10px] font-sweet mt-1">LAST UPDATED: JULY 2026</p>
        </div>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">7-Day Return Window</h2>
        <p>
          We want you to love your purchases. If you are not completely satisfied, you may initiate a return within **7 days** of delivery. 
        </p>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">Conditions for Return</h2>
        <p>
          To be eligible for a return, your items must be in their original condition: **unused, unworn, unwashed, and with all original tags attached**. Please note that items marked as **Final Sale** are not eligible for return, exchange, or refund.
        </p>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">Damaged or Incorrect Items</h2>
        <p>
          Please inspect your order upon reception. **Damaged, defective, or incorrect items must be reported within 48 hours of delivery** to <a href="mailto:support.we4u@gmail.com" className="font-bold text-brand-burgundy hover:underline">support.we4u@gmail.com</a>. Please include clear photos of the damage or incorrect item along with your order number.
        </p>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">How To Initiate A Return</h2>
        <p>
          To start a return, email us at <a href="mailto:support.we4u@gmail.com" className="font-bold text-brand-burgundy hover:underline">support.we4u@gmail.com</a> or message our stylists on WhatsApp at <span className="font-bold text-brand-dark">+91 93286 85342</span>. Once approved, we will provide you with the return shipping address. Customers are responsible for paying their own return shipping costs.
        </p>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">Refunds & Processing</h2>
        <p>
          Once we receive and inspect your returned package, your refund will be processed, and a credit will automatically be applied to your original payment method (PayPal) within **5 to 7 business days**.
        </p>
      </div>
    </div>
  );
}
