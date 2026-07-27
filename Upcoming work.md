# WE4U — Design Fix, Stitch Alignment & Backend Setup Sprint

## Objective
Close the gap between the current live build and the approved Google Stitch design (`/design.md`), fix outstanding UI/UX glitches, stand up the Supabase backend properly, and apply the Ponytail coding ruleset throughout — all before the next review checkpoint.

---

## Task 1 — Apply Ponytail Coding Ruleset
- Ponytail stored in folder (.agents\AGENTS.md)
- Ponytail (https://github.com/DietrichGebert/ponytail) is installed in the project — it's an AI-agent ruleset that enforces minimal, YAGNI-style code: simplest solution that works, standard library before custom code, native platform features before extra dependencies.
- Enable it for this sprint at the `full` level (default) for all AI-assisted work on Tasks 2 and 3 below — glitch fixes and Stitch-alignment changes should favor the smallest correct diff, not new abstractions or extra components.
- If using Claude Code/Cursor/Copilot CLI etc., confirm the plugin is active each session (`/ponytail` command or equivalent) before starting fix work.
- Use `ponytail-review` (or the review command for your host) after Tasks 2 and 3 to catch any over-built fixes — e.g. a new custom component where a native HTML element would do, or new state management added for something that didn't need it.

## Task 2 — UI/UX Glitch Audit & Fix
- Do a full pass across every page listed in Section 2 (Home, PLP, PDP, Cart, Checkout, Account, policy pages, 404) and log every visual/interaction bug found: broken layouts, misaligned components, inconsistent spacing, overlapping elements, broken hover/focus states, responsive breakpoints failing (375px/768px/1280px per Section 3).
- Prioritize by severity: **Blocking** (breaks checkout/auth/payment flow) → **High** (visible on every page, e.g. header/footer) → **Medium** (isolated to one page/component) → **Low** (cosmetic, non-blocking).
- Fix in priority order; re-test each fix at all three breakpoints before marking resolved.
- Confirm every fixed component still meets the 7-state requirement from Section 3 (default/hover/focus-visible/active/disabled/loading/error) — don't fix a visual bug while accidentally dropping a state.
- Document each fix: what was broken, where, what caused it, what changed.

## Task 3 — Match UI to Stitch Design Precisely
- Go screen-by-screen against the Stitch-generated designs referenced in `/design.md` (Section 3's Stitch prompt) and diff the live build against them.
- Check: exact color token usage (no off-token hex values), typography scale adherence, spacing/radius token adherence, component layout order (header → announcement bar → nav → hero → best sellers → category carousel → newsletter → about/trust badges → footer, per Section 3's layout reference).
- Flag any deviation — even small ones (wrong padding, wrong font weight, missing hover state) — and correct it to match Stitch exactly rather than approximating.
- Re-render the affected page and compare side-by-side with the Stitch export before marking complete.

## Task 4 — Supabase Backend Setup
- Create the Supabase project (or confirm the existing one) and run the schema migrations for all tables from the master prompt's Section 7 (products, categories, users, addresses, orders, order_items, cart_items, wishlist, discount_codes, reviews).
- Enable Row Level Security on every table before any client-side work touches it — this must happen before Task 2/3 fixes go live, since RLS gaps are a live data-exposure risk, not a cosmetic one.
- Set up `.env.local` with the Supabase URL/anon key/service role key + Stripe/Resend keys per the master prompt's env variable list; confirm `.env.local` is in `.gitignore` and commit a matching `.env.example` with placeholder values.
- Wire up `lib/supabase/client.ts` (browser, anon key only) and `lib/supabase/server.ts` (server-only, service role key never in a client bundle).
- Confirm the app fails loudly on boot if a required Supabase/Stripe env var is missing, rather than failing silently at first use.
- If working locally, run `supabase start` for a local Postgres/Auth/Storage stack instead of pointing dev work at production.

---

## Timeline (6 working days)

| Day | Focus | Deliverable |
|---|---|---|
| Day 1 | Task 1 — confirm Ponytail active + Task 4 — Supabase project/schema/RLS setup | Ponytail confirmed running; Supabase tables + RLS live; `.env.local`/`.env.example` in place |
| Day 2 | Task 2 audit (log all glitches, no fixes yet) | Full glitch log with severity ratings |
| Day 3 | Task 2 — fix Blocking + High severity glitches | Checkout/auth/header/footer stable across breakpoints |
| Day 4 | Task 2 — fix Medium + Low severity glitches | Full glitch log closed out |
| Day 5 | Task 3 — Stitch design diff pass, screens 1-10 (Home, PLP, PDP, Cart, Checkout) | Side-by-side comparison + corrections applied |
| Day 6 | Task 3 — Stitch design diff pass, remaining screens (Account, policy pages, 404) + Ponytail review pass + final QA | Sign-off-ready build |

---

## Design Specifications & References
- Design tokens & component states: `/design.md` (root) — Section 3 of the master project prompt
- Google Stitch source: https://stitch.withgoogle.com/ (re-generate or re-export screens if the original Stitch session is still accessible)
- Content/copy source: https://we4u.online/ (for placement and product/category matching only — not visual design)
- Breakpoints to test: 375px (mobile), 768px (tablet), 1280px (desktop)
- Accessibility bar: WCAG 2.2 AA — every glitch fix must not introduce a contrast or focus-visibility regression

## Definition of Done
- [ ] Ponytail ruleset active for all AI-assisted fix/alignment work, review pass completed
- [ ] Supabase schema live with RLS enabled on every table, `.env.local`/`.env.example` set up correctly, no secrets in the client bundle
- [ ] Glitch log fully closed, all severities fixed and re-tested at 3 breakpoints
- [ ] Every screen matches its Stitch design 1:1 (tokens, spacing, layout order, states)
- [ ] No accessibility regressions introduced
- [ ] Before/after screenshots captured for review sign-off