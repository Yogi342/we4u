import type { Metadata } from "next";
import "./globals.css";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/layout/CartDrawer";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { ProductsProvider } from "@/context/ProductsContext";
import { CurrencyProvider } from "@/context/CurrencyContext";

export const metadata: Metadata = {
  title: "Women's Dresses & Trending Fashion Online | WE4U",
  description: "Shop trendy women's dresses, tops, co-ords and casual wear at WE4U. New arrivals weekly, free US shipping on orders over $50, and affordable fashion you'll love.",
  keywords: "women fashion, linen dresses, tops, bottoms, activewear, online shopping, we4u",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-brand-bg text-brand-dark" suppressHydrationWarning>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <ProductsProvider>
                <CurrencyProvider>
                  <AnnouncementBar />
                  <Header />
                  <main className="flex-grow flex flex-col">{children}</main>
                  <Footer />
                  <CartDrawer />
                </CurrencyProvider>
              </ProductsProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
