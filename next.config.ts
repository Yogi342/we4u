import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self' https: data: blob: 'unsafe-inline' 'unsafe-eval'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://api.razorpay.com https://*.razorpay.com https://www.paypal.com https://*.paypal.com https://*.paypalobjects.com https://js.stripe.com",
              "script-src-elem 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://api.razorpay.com https://*.razorpay.com https://www.paypal.com https://*.paypal.com https://*.paypalobjects.com https://js.stripe.com",
              "frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com https://*.razorpay.com https://www.paypal.com https://*.paypal.com https://*.paypalobjects.com https://js.stripe.com https://hooks.stripe.com",
              "connect-src 'self' https: wss: https://api.razorpay.com https://lumberjack.razorpay.com https://*.razorpay.com https://www.paypal.com https://*.paypal.com https://api.stripe.com",
              "img-src 'self' data: blob: https: http:",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
