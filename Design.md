# WE4U Google Stitch Design Tokens & System Reference

## 1. Brand Tokens

### Color Palette
- **Primary Text**: `#3e2724` (Near-black warm dark brown)
- **Secondary Text**: `#321e1e` (Muted dark brown)
- **Tertiary Text/Accent Contrast**: `#ffffff` (Pure white)
- **Background Base**: `#fffbf7` (Soft cream/off-white)
- **Background Muted**: `#ebe5e1` (Light grey-cream border/surface shade)
- **Accent Burgundy**: `#a94c58` (Signature brand accent color)
- **Border Default**: `#ebe5e1` (Light warm grey border)

### Typography
- **Primary Font**: `sweet-sans-pro`, sans-serif
- **Secondary Font / Headlines**: Serif (e.g., `Playfair Display` or `Literata`)
- **Base Font Size**: `12px` (600 weight, `16.8px` line-height)
- **Scale**:
  - `xs`: `10px`
  - `sm`: `11px`
  - `md`: `12px`
  - `lg`: `13px`
  - `xl`: `14px`
  - `2xl`: `22px`
  - `3xl`: `24px`
  - `4xl`: `28px`

### Radius
- `xs`: `2px` (Utility components)
- `sm`: `6px` (Buttons, input fields)
- `md`: `16px` (Product cards, major layouts)
- `lg`: `100px` (Pills, badges)

### Spacing & Layout Grid
- **Spacing Units**: `1px`, `2px`, `4px`, `6px`, `8px`, `8.8px`, `10px`, `12px`
- **Max Width**: `1280px` (Centered content)
- **Layout Flow**: 
  1. Announcement Bar
  2. Utility Header (Currency, centered logo, search, wishlist, account, cart)
  3. Primary Nav (with hover Mega-Menu)
  4. Promo Banner
  5. Hero Banner
  6. Best Sellers Grid
  7. Category Carousel
  8. User-Generated Content (UGC) "Shop the Look" Carousel
  9. Newsletter Signup
  10. Trust Badges
  11. Footer

### Motion & Transitions
- `instant`: `150ms` (Snappy hovers)
- `fast`: `200ms`
- `normal`: `300ms` (Layout slide-ins)
- `slow`: `500ms`

---

## 2. Component States (All interactive components must define these 7 states)
1. **Default**: Standard layout styles.
2. **Hover**: Smooth color/opacity transitions (150ms-200ms).
3. **Focus-visible**: Solid, clear outline/focus ring for keyboard accessibility.
4. **Active**: Slightly pressed or darker shade state.
5. **Disabled**: Muted background/text and `pointer-events-none`.
6. **Loading**: Spinning loading icon or skeleton state.
7. **Error**: Accent burgundy border or warning text.

---

## 3. WCAG 2.2 AA Compliance
- **Contrast**: Text/button ratios must be at least 4.5:1.
- **Keyboard Navigation**: Fully operable tab indices and visible focus states.
- **Touch Targets**: Minimum 44x44px target sizes for interactive elements.
