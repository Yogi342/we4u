import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { checkRateLimit } from "./lib/supabase/rate-limit";

export async function proxy(request: NextRequest) {
  // 1. Get Client IP Address safely from standard headers
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || 
             request.headers.get("x-real-ip") || 
             "127.0.0.1";
  const path = request.nextUrl.pathname;

  // 2. Perform Rate Limiting check
  let limit = 60;
  let windowMs = 60000; // 60 hits per minute

  if (path.startsWith("/api/auth/")) {
    limit = 5;
    windowMs = 15 * 60 * 1000; // 5 hits per 15 minutes
  }

  const rateLimit = await checkRateLimit(ip, path, limit, windowMs);
  
  if (!rateLimit.success) {
    const retryAfter = Math.ceil((rateLimit.reset.getTime() - Date.now()) / 1000);
    return new NextResponse("Too Many Requests. Please try again later.", {
      status: 429,
      headers: {
        "Content-Type": "text/plain",
        "Retry-After": retryAfter.toString(),
      },
    });
  }

  const response = NextResponse.next();

  // 3. Security Headers (Section 5 Security Rules)
  const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    img-src 'self' blob: data: https://*.googleusercontent.com https://*.supabase.co https://lh3.googleusercontent.com;
    font-src 'self' https://fonts.gstatic.com;
    frame-src 'self' https://js.stripe.com;
    connect-src 'self' https://*.supabase.co https://api.stripe.com;
  `.replace(/\s{2,}/g, ' ').trim();

  response.headers.set("Content-Security-Policy", cspHeader);
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - assets (images / brand assets)
     */
    "/((?!_next/static|_next/image|favicon.ico|assets).*)",
  ],
};
