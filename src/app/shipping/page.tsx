export default function ShippingPolicyPage() {
  return (
    <div className="bg-brand-bg min-h-screen py-10 md:py-16">
      <div className="max-w-[700px] mx-auto px-4 md:px-6 flex flex-col gap-6 text-xs text-brand-muted-dark leading-relaxed animate-fade-in">
        
        {/* Title */}
        <div className="text-center border-b border-brand-border pb-6 mb-4">
          <span className="text-[10px] font-sweet text-brand-burgundy tracking-[0.25em] font-semibold">CUSTOMER SUPPORT</span>
          <h1 className="font-serif text-3xl font-extrabold text-brand-dark mt-1">Shipping Policy</h1>
          <p className="text-[10px] font-sweet mt-1">LAST UPDATED: JULY 2026</p>
        </div>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">Processing Time</h2>
        <p>
          All orders are processed and shipped from our international warehouses within 1 to 3 business days (excluding weekends and holidays) after receiving your order confirmation email. You will receive another notification when your order has shipped.
        </p>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">Shipping Timeframes & Rates</h2>
        <p>
          We offer flat-rate international shipping and free standard shipping on orders over $50 within the United States. Please note that we do not offer express shipping services at this time.
        </p>
        
        <div className="border border-brand-border rounded-md overflow-hidden bg-brand-bg mt-2">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-brand-muted/10 border-b border-brand-border text-[10px] font-sweet text-brand-dark">
                <th className="p-3">DESTINATION</th>
                <th className="p-3">SHIPPING TIME</th>
                <th className="p-3">FLAT RATE</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-brand-border">
                <td className="p-3 font-semibold text-brand-dark">United States</td>
                <td className="p-3">10 - 14 business days</td>
                <td className="p-3">$5.99 (FREE over $50)</td>
              </tr>
              <tr className="border-b border-brand-border">
                <td className="p-3 font-semibold text-brand-dark">India & UAE</td>
                <td className="p-3">7 - 14 business days</td>
                <td className="p-3">$4.99</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-brand-dark">Rest of World</td>
                <td className="p-3">10 - 18 business days</td>
                <td className="p-3">$8.99</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 className="font-serif text-base font-bold text-brand-dark mt-2">Customs, Duties & Taxes</h2>
        <p>
          WE4U is not responsible for any customs and taxes applied to your order. All fees imposed during or after shipping are the responsibility of the customer (tariffs, taxes, etc.).
        </p>
      </div>
    </div>
  );
}
