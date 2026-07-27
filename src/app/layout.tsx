import type { Metadata, Viewport } from "next";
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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://we4u.online";

export const viewport: Viewport = {
  themeColor: "#5C1D24",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Women's Dresses & Trending Fashion Online | WE4U",
    template: "%s | WE4U Fashion",
  },
  description:
    "Shop trendy women's dresses, tops, co-ords, and casual wear at WE4U. New arrivals weekly, free shipping on orders over $50, powered by Shopify Headless.",
  keywords: [
    "women fashion",
    "linen dresses",
    "tops",
    "bottoms",
    "activewear",
    "co-ords",
    "online shopping",
    "we4u",
    "shopify headless",
  ],
  authors: [{ name: "WE4U Fashion" }],
  creator: "WE4U Studio",
  publisher: "WE4U Fashion",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: "Women's Dresses & Trending Fashion Online | WE4U",
    description:
      "Shop trendy women's dresses, tops, co-ords, and casual wear at WE4U. New arrivals weekly, free shipping on orders over $50.",
    siteName: "WE4U",
  },
  twitter: {
    card: "summary_large_image",
    title: "Women's Dresses & Trending Fashion Online | WE4U",
    description:
      "Shop trendy women's dresses, tops, co-ords, and casual wear at WE4U.",
    creator: "@we4ufashion",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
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
