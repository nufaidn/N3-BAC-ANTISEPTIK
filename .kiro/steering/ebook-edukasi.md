# E-Book Edukasi - Implementation Context

## Scope & Constraints

### Desktop Only (≥1024px)
- All new 3D book, pagination, and scroll interactions apply only to desktop viewports.
- Mobile/tablet (<1024px) uses `EbookEducationMobile` component with old carousel tabs—unchanged.
- Breakpoint: `lg:` prefix or `@media (min-width: 1024px)`.

### Content Source
- All text, images, structure sourced from `data/educationBook.ts` only.
- No hardcoded content or made-up text in components.
- Product images from `PRODUCT_IMAGES` array.

## Interaction Model

### State Transitions

**Closed Cover:**
- User sees title, description, closed book on right with floating animation.
- Scroll behavior: normal page scroll (not locked).
- Click book to open → triggers 3D flip animation (1.2–1.6s).

**Open Book (after click):**
- Book rotates 180° on Y-axis (engsel at center), revealing 2 spreads.
- Left text fades out during animation.
- Book centers on screen, sticky.

**Reading Mode:**
- Scroll wheel/trackpad = navigate spreads (page flip animation).
- Scroll up from first spread = exit, scroll normally to previous section.
- Scroll down from last spread = exit, scroll normally to next section.
- No scroll trapping; navbar and links remain functional.

### Navigation
- Keyboard: Arrow keys (future Tahap 3).
- Dev buttons (Tahap 2 only): "Prev / Next" to test spreads.
- Tab indicators for quick chapter jump (Tahap 3).

## Pagination Rules

### Per-Chapter Structure
- **Each chapter starts on a new spread, left page only.**
- Blocks flow: left page → right page → new spread (but only within same chapter).
- **One spread = one chapter only.** Never mix chapters in a single spread.

### Headers
- **Full header** (tag + chapter title + intro): First spread of chapter only. Measured once per chapter.
- **Short header** (tag only): Continuation spreads. Measured once.
- Each page's usable height = 640px − padding − header height (for that page) − footer height.

### Content Flow
- Atomic blocks (checks, cards) distributed left → right.
- If block doesn't fit on right, move to new spread.
- Measure block heights offscreen after `document.fonts.ready`.

### Product Image
- Shown on right page if remaining height ≥ image height + margin (100px approx).
- If right page is entirely empty, show product image centered (proportional size).
- Never clip or force product into insufficient space.

## Logging & Validation

### Pagination Log Format
```
[Pagination] Created 3 spreads with 11 atomic blocks
  Spread 1: Mengenal PHMB
    Left: [Bab 1] Blok 1 (100px) | [Bab 1] Blok 2 (100px)
    Right: [Bab 1] Blok 3 (95px)
    Remaining: 141px | Product: ✅
```

### Assertions
- Total blocks placed = 11 (error if mismatch).
- Each spread = single chapter (error if mix).
- No block scrollHeight > clientHeight (warn if overflow).

### Data Attributes (for testing)
- `data-chapter`: Chapter number on each block (for Playwright).
- `data-testid`: "page-left", "page-right", "content-left", "content-right".

## Animation Specs

### Book Open (1.2–1.6s)
- Easing: `cubic-bezier(0.65, 0, 0.35, 1)` (smooth).
- Text fade: opacity 1 → 0, translateX -20px.
- Book: translateX right → center, scale 1 → 1.05.
- Cover: rotateY 0 → 180° (engsel: left center), perspective 2500px.

### Page Flip (scroll-driven, Tahap 3)
- Current page right: rotateY 0 → 180° (engsel: center), opacity 1 → 0.
- Next page (behind): backface hidden, opacity 0 → 1.
- Duration: 700–900ms or scrubbed to scroll progress.

## Testing Checklist

- [ ] Desktop: cover shows, book closes before click.
- [ ] Desktop: book click → flip animation, centered.
- [ ] Desktop: 3 spreads, 11 blocks, all visible, no overflow.
- [ ] Desktop: each spread = single chapter.
- [ ] Desktop: product image on Spread 3.
- [ ] Mobile: old carousel visible, no errors.
- [ ] Build: `npm run build` exit 0.
- [ ] Typecheck: `npm run typecheck` exit 0.
- [ ] No package.json/lock changes (except framer-motion).

## Files

- `components/EbookEducationDesktop.tsx` - Desktop container.
- `components/EbookEducationMobile.tsx` - Mobile carousel (unchanged).
- `components/ebook/usePagination.ts` - Pagination logic.
- `components/ebook/BookCover.tsx` - Cover 3D.
- `components/ebook/BookSpread.tsx` - Spread renderer.
- `data/educationBook.ts` - Content source.
