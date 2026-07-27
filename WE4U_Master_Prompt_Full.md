# WE4U — Master Project Prompt
Full build spec: brand data, all pages, design system, tech stack, project structure, and security rules. Use this as the single source of truth / drop-in `CLAUDE.md` for the project root.

---

## 0. Project File Structure Notes
- **`/design.md`** lives in the project root — it contains the Google Stitch design system reference (tokens, component states, layout patterns from Section 3 below). Any AI coding agent working on this repo must read `/design.md` first before generating any UI code, and match every screen to it — colors, spacing, radius, and motion values come from there, not from memory or defaults.
- **`/assets/images/`** — before building any page, assess this folder: inventory what's already there (product photos, hero images, category tiles, logo files), check naming/sizing consistency, confirm formats (WebP/JPG optimized, not raw unoptimized uploads), and flag any missing images needed for a page (e.g. no hero image, no category thumbnails) instead of using placeholder stock images silently. Report what's present vs. missing before generating pages that depend on those assets.
- Reference `/design.md` + `/assets/images/` together whenever building or editing any page — don't invent new colors/spacing or substitute unlisted images.
- **Content reference:** use https://we4u.online/ as the source for all copy and content decisions only — product names, category names/hierarchy, page copy tone, policy text, section headings. This does NOT extend to visual design (that comes from `/design.md`). When placing an image from `/assets/images/`, cross-check the live WE4U site to determine which product/category that image corresponds to and which section it belongs in (hero vs. best sellers vs. a specific category grid) — don't guess placement or invent a product name for an unlabeled image; match it against WE4U's actual listing first.

### Folder Structure (feature-first, scalable)
```
we4u/
├── design.md                    # Stitch design tokens (root)
├── .env.example
├── .gitignore
│
├── assets/
│   └── images/
│       ├── hero/
│       ├── products/
│       │   ├── dresses/
│       │   ├── tops/
│       │   ├── bottoms/
│       │   └── activewear/
│       ├── categories/
│       └── brand/               # logo, favicon, og-image
│
├── app/                          # Next.js App Router
│   ├── (storefront)/
│   │   ├── page.tsx              # Home
│   │   ├── [category]/           # PLP — /dresses, /tops etc.
│   │   │   └── page.tsx
│   │   ├── product/[slug]/       # PDP
│   │   │   └── page.tsx
│   │   ├── cart/page.tsx
│   │   ├── checkout/page.tsx
│   │   ├── search/page.tsx
│   │   └── about|contact|faq|shipping|returns|terms|privacy/
│   │       └── page.tsx
│   ├── (account)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── account/
│   │   │   ├── page.tsx          # dashboard
│   │   │   ├── orders/page.tsx
│   │   │   ├── wishlist/page.tsx
│   │   │   └── addresses/page.tsx
│   ├── api/
│   │   ├── checkout/route.ts
│   │   ├── webhooks/stripe/route.ts
│   │   └── ...
│   └── not-found.tsx             # 404
│
├── components/
│   ├── ui/                       # buttons, inputs, badges — generic, reusable
│   ├── layout/                   # Header, Footer, MegaMenu, AnnouncementBar
│   ├── product/                  # ProductCard, ProductGallery, SizeSelector
│   ├── cart/                     # CartDrawer, CartLineItem
│   └── forms/                    # CheckoutForm, ContactForm
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── queries/              # one file per entity: products.ts, orders.ts
│   ├── stripe.ts
│   ├── validation/                # Zod schemas, one per form
│   ├── rate-limit.ts
│   └── utils.ts
│
├── types/                         # shared TS types (Product, Order, User)
├── styles/                        # globals.css, tailwind config tokens from design.md
├── middleware.ts                  # auth guard, security headers
└── public/                        # static files Next.js serves directly
```

**Why this scales:**
- `app/(storefront)` and `app/(account)` are route groups — new sections (e.g. a blog) drop in as a third group without touching existing ones
- `components/` split by domain (product, cart, layout) not by page — a component gets reused instead of duplicated per page
- `lib/supabase/queries/` — one file per DB entity means adding a new feature (reviews, referrals) means one new query file, not editing a shared "queries.ts" god-file
- `assets/images/products/[category]/` mirrors the nav categories, so image placement (per the content-reference rule above) maps 1:1 to WE4U's actual category structure
- Zod schemas live separately from forms so validation logic is shared between client forms and API routes — no duplicated rules

---

## 1. Brand & Business Data (source: https://we4u.online/)
- Name: WE4U | Tagline: "Made For You" | Founded: EST. 2024
- Niche: Women's fashion — dresses, tops, co-ords, bottoms, activewear
- Positioning: "Fashion that feels good. At a price that makes sense."
- Mission: "We4u is a women's fashion brand built around one idea: trendy, well-made pieces shouldn't cost a fortune. We hand-pick every style so you don't have to spend hours searching."
- Our Story: "Vogue Is Here To Make Women Bold Out The Trend" | Our Mission: "Empowering Women Through Timeless Elegance"
- Pull-quote: "Fashion is not something that exists in dresses only. Fashion is in the sky, in the street, fashion has to do with ideas, the way we live, what is happening."
- Stats strip: 223+ Styles curated | $50+ Free US shipping | <24hr Support response | 30 Day return policy
- Categories: Dresses (Mini/Midi/Maxi/Casual/Vacation/Summer/Floral), Tops (Crop/Long Sleeve), Bottoms (Jeans/Leggings/Pants/Skirts/Shorts/Sweatpants), Activewear (Gym/Yoga/Leggings), Co-ord Sets, Western Wear
- Trust badges: Secure Payments, Tracked Orders, Easy Returns, Quality Checked, Real Human Support
- Shipping: international warehouses, no express; India/UAE 7-14 days, US 10-14 days, rest of world 10-18 days; processing 1-3 days
- Returns: 7 days from delivery per WE4U's actual policy page (contradicts homepage's "30 Day" claim — resolve before launch); unused/tags attached; refund 5-7 business days
- Contact: support.we4u@gmail.com, WhatsApp +91 93286 85342, Instagram instagram.com/we4u.studio, Facebook
- Payment: PayPal | Pricing pattern: ~25-30% "sale" markdown, $27-$50 range

---

## 2. All Pages to Build
1. Home
2. Collection/Product Listing (Dresses, Tops, Bottoms, Activewear, Sale, New Arrivals, Best Sellers, Trending Now)
3. Product Detail Page (PDP)
4. Cart (drawer + full page)
5. Checkout + Order Confirmation
6. Search results/overlay
7. Login
8. Register
9. Account dashboard
10. Order tracking
11. Order history
12. Wishlist
13. About Us
14. Contact
15. FAQ
16. Shipping Policy
17. Refund & Returns Policy
18. Terms & Conditions
19. Privacy Policy
20. 404 page

---

## 3. Design System

### Tokens (Petal & Pup-derived, applied to WE4U brand)
- Typography: `font.family.primary=sweet-sans-pro`, base 12px/600/16.8px line-height; scale xs(10px) sm(11px) md(12px) lg(13px) xl(14px) 2xl(22px) 3xl(24px) 4xl(28px)
- Color: `text.primary=#3e2724` `text.secondary=#321e1e` `text.tertiary=#ffffff` `surface.base=#000000` `surface.muted=#fffbf7` `border.default=#ebe5e1` `accent.burgundy=~#a94c58`
- Spacing: 1px/2px/4px/6px/8px/8.8px/10px/12px
- Radius: xs 2px, sm 6px, md 16px, lg 100px (pill) | Motion: instant 150ms, fast 200ms, normal 300ms, slow 500ms
- Components must define all 7 states: default, hover, focus-visible, active, disabled, loading, error
- WCAG 2.2 AA required: 4.5:1 contrast, visible focus rings, full keyboard operability, 44x44px touch targets, no color-only state indicators

### Layout reference (from WE4U + Petal & Pup)
- Announcement bar → utility row (currency selector, centered logo, search/wishlist/account/cart) → primary nav (mega-menu on hover/tap) → promo banner → hero → best sellers grid → category carousel → UGC "Shop the Look" carousel → newsletter block → about/trust badges → footer

### Google Stitch Design Prompt
Paste into https://stitch.withgoogle.com/ per screen:

```
Design a women's fashion e-commerce website called "WE4U" — warm, feminine,
editorial-minimal aesthetic. Cream/off-white (#fffbf7) background, burgundy accent
(#a94c58), near-black (#3e2724) body text. Serif headlines paired with uppercase-
tracked sans-serif nav and labels.

Generate: Home (hero, best sellers grid, category carousel, newsletter, about/trust
badges, footer) → Product Listing (filters, sort, product grid with wishlist hearts) →
Product Detail (gallery + info panel + accordion + related items) → Cart drawer →
Checkout (step indicator + sticky order summary) → Login/Register.

Style rules: generous whitespace, flat/no heavy shadows, outline/pill CTA buttons,
one accent color used consistently, responsive at 375/768/1280px.
```

---

## 4. Tech Stack
- **Frontend:** Next.js + Tailwind CSS + Framer Motion
- **Backend:** Next.js API routes / Node.js + Express
- **Database/Auth/Storage:** Supabase (Postgres + Auth + Storage)
- **Commerce:** Custom cart/order tables or Medusa.js
- **Payments:** Stripe (covers PayPal), Razorpay for India
- **SEO:** Next.js metadata API, JSON-LD (Product/Organization/BreadcrumbList), next-sitemap
- **Hosting:** Vercel + Supabase Cloud
- **Email:** Resend or SendGrid
- **Design tool:** Google Stitch (AI-generated screens, see Section 3)

---

## 5. Security Rules (mandatory, all pages/features)
Apply throughout — this is the non-negotiable security baseline for every module built.

**Secrets:** all API keys/DB URLs in `.env` only, never in frontend code; `.gitignore` excludes `.env*`; only `NEXT_PUBLIC_`-prefixed vars reach the client, and never secret keys; generate `.env.example` with empty values.

**Rate limiting:** auth routes 5 req/15min/IP; general API 60 req/min/IP; AI/LLM endpoints 10 req/min/user; uploads 5 req/min/IP; return `429` + `Retry-After`; never silently swallow limit errors on frontend. Use `express-rate-limit` (Node) or Upstash Redis (edge/Vercel).

**Input validation:** server-side validation on everything via Zod; sanitize strings to prevent XSS; parameterized queries/ORM only, never raw string-concatenated SQL; validate type/length/allowed chars/enum; file uploads validated by MIME + extension + size on server; reject with `400` and log the attempt.

**Auth:** use Supabase Auth (or NextAuth/Clerk) — never roll your own; bcrypt min cost 12 if storing passwords directly; JWT short expiry (15-60 min), signed with 32+ char secret; refresh tokens in httpOnly cookies, never localStorage; check both identity AND resource ownership on every protected request (e.g. order access, account edits); account lockout after repeated failed logins; explicit role checks on any admin routes.

**Database:** ORM only (Prisma/Drizzle/Supabase client) — never raw concatenated queries; least-privilege DB role; sanitize all fields before write; never return raw DB errors to the client (they leak schema).

**CORS:** no wildcard in production; explicit origin whitelist (your storefront domain only); restrict methods per endpoint; credentials flag only where needed.

**HTTP headers:** set CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, HSTS, `Referrer-Policy: strict-origin-when-cross-origin`; remove `X-Powered-By`. Use `helmet` in Node/Express or Next.js middleware equivalents.

**File uploads (product images, review photos, avatars):** validate MIME + extension server-side; 5MB image / 25MB doc limits; store in Supabase Storage/S3/Cloudinary outside web root; rename to UUID, never original filename; no executable permissions on served files.

**Error handling:** generic messages to users ("Something went wrong"); full context (timestamp, user ID, route, sanitized input) logged server-side only via Sentry/Logtail; correct status codes (4xx client, 5xx server) — never 500 for validation failures.

**Dependencies:** run `npm audit` after every install, fix high/critical; pin versions via `package-lock.json`; avoid unmaintained packages (2+ years no updates on security-relevant libs).

**XSS:** no `dangerouslySetInnerHTML` unless sanitized via DOMPurify (e.g. rendering user reviews); no `eval()`/`new Function()`/raw `innerHTML` with dynamic content; no inline scripts, enable CSP.

**AI/LLM features (if added — e.g. size recommendation chatbot, search assist):** treat all user input to the LLM as untrusted, sanitize before sending; always set `max_tokens`; route all LLM calls through your backend only, key never in browser; log token usage per user; enforce per-user token budgets; sanitize LLM output before rendering (XSS risk).

**Pre-deploy checklist (run before every ship):**
- [ ] `.env` not committed to git
- [ ] All secrets set in hosting platform's env config (Vercel/Supabase)
- [ ] Debug mode/dev logging off in production
- [ ] Database not publicly exposed
- [ ] HTTPS enforced
- [ ] Rate limiting active on all public endpoints (checkout, login, search, newsletter signup)
- [ ] CORS restricted to your production domain
- [ ] Unused/test API routes removed or protected

### Quick Reference
| Area | Core Rule |
|---|---|
| Secrets | `.env` only, never frontend |
| Rate Limiting | 5/15min auth, 60/min general API |
| Input Validation | Server-side, Zod schemas |
| Auth | Supabase Auth, httpOnly refresh cookies, ownership checks |
| Database | ORM/parameterized only, no raw concat |
| CORS | No wildcard, explicit origin |
| HTTP Headers | CSP, HSTS, X-Frame-Options DENY |
| File Uploads | MIME+ext+size validated, UUID rename |
| Error Handling | Generic to client, full detail in logs |
| Dependencies | Audit + pin versions |
| XSS | No dangerouslySetInnerHTML/eval, DOMPurify |
| AI/LLM | Server-side keys, sanitize in/out, token budgets |

---

## 6. Pre-Launch Security Audit — Run in Order Before Going Live
Run these five checks sequentially against the full website (every page in Section 2, every asset path, `/design.md`-driven UI, and all Supabase/Stripe integrations). Each ends with the agent reporting exactly what it found and fixed — verify, don't trust blindly.

1. **Secret Leak Prevention** (Gitleaks-based) — scan the entire codebase for hardcoded API keys, Supabase service role key, Stripe secret key, DB URLs; confirm only `NEXT_PUBLIC_`-prefixed vars reach the client and none are sensitive; confirm `.env` in `.gitignore` + `.env.example` exists; check logs/error handlers/API responses for leaked secrets; warn in README to rotate anything previously hardcoded.
2. **Personal Data Flow Audit** (Bearer-based) — map every point WE4U collects user data (email, phone, address, payment info from checkout/account/newsletter forms); clean all logs of PII; audit what data goes to Stripe/Resend/analytics and strip unneeded fields; confirm passwords are hashed (bcrypt/argon2), never logged or returned; check cookies (httpOnly/secure/sameSite) and confirm no PII in localStorage; filter API responses to only what the client needs; add an account-deletion flow.
3. **Pre-Deploy Production Audit** (ECC-based) — verify all required env vars fail loudly if missing; strip debug console.logs, test endpoints (`/test`, `/seed-data`), commented-out code; confirm generic error messages + correlation IDs to client, full detail server-side only; confirm security headers (CSP, HSTS, X-Frame-Options, nosniff) via helmet; confirm rate limiting on login/signup/password-reset/checkout; confirm CORS restricted to the production domain; confirm DB uses TLS and isn't publicly exposed.
4. **Deep Security Audit — Payments & Auth** (Trail of Bits-based) — this app has Stripe payments and Supabase email/password + session auth. Check every protected route/API for proper auth middleware and IDOR (no user ID from client trusted without an ownership check — cart, orders, wishlist, account); check password-reset tokens are random/single-use/15-min expiry; check JWT signing strength, expiry, logout blacklist; server must independently recalculate order totals/discounts, never trust client-submitted prices; verify Stripe webhook signatures before marking orders paid; re-check SQL injection, XSS, and file-upload validation across every form (checkout, contact, reviews, account).
5. **Attacker's Perspective Review** (ECC-based) — attempt ID manipulation on order/wishlist/account endpoints; check for auth bypass and default admin creds; check role/privilege escalation on any admin routes; check abuse limits on signup, newsletter signup, promo codes, and file uploads; inject script into every text field (search, reviews, contact form, checkout fields); check for exposed `.env`, `.git`, Supabase/Stripe debug endpoints, or health-check info leaks; check business-logic abuse (negative cart quantities, stacked discount codes, repeat free-trial/referral abuse if those features exist).

Re-run step 5 after every major feature addition — new code is new attack surface. These AI-run checks are not a substitute for a human security review if the site handles real payments at scale.