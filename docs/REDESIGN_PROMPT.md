# Namsewal Bakery: website redesign prompt

> Implementation brief for rebuilding the Namsewal Bakery website. Read it fully before writing code.

---

## 1. Role & goal

You are a senior creative developer and motion designer. You build award-level, Awwwards-style sites, and they still load fast on a mid-range Android phone over a 4G connection in Nepal.

Rebuild the **Namsewal Bakery** website so that a visitor:

1. **Feels like they are baking** as they scroll, from flour to finished cake.
2. **Sees every product** with full information: name, category, price, unit and customisation cost.
3. **Can design their own cake** in an interactive, game-like builder and send the order to the bakery.
4. **Unlocks achievements** while exploring, so they want to keep going.
5. **Finds both branches** (Itahari and Kathmandu) easily, with contact details and directions.

The site has to look premium, feel playful, and stay usable. Animation supports the content and never gets in the way of it.

---

## 2. What exists today (the starting point)

**Stack:** Next.js 14.2 (App Router), React 18, TypeScript, Tailwind 3.4, framer-motion 11, react-icons, `@tabler/icons-react`. ESLint, Prettier and Husky are set up. `npm run build` passes clean.

| Route | File | Current state |
|---|---|---|
| `/` | `components/Home/HomeWrapper.tsx` | Video hero → 3-image grid (Pastries, Fruit Cake, Cup Cakes) → category cards → image slider → 10-image gallery |
| `/[slug]` | `app/[slug]/page.tsx` | Category detail: description plus a grid of cake cards with "Buy Now" linking to Facebook |
| `/menu` | `app/menu/page.tsx` | One static `menu.jpg` image |
| `/contact` | `app/contact/page.tsx` | Itahari branch only: address, phone, email, Google Maps iframe |

**Data:** `data/categoryData.ts` holds 10 categories and about 125 products. Prices are per pound, except Cup Cakes and Pastries, which are per piece. Every non-cupcake item costs "+NRS 300 for customisations".

| Category | Slug | From (NRS) | Unit |
|---|---|---|---|
| Black Forest | black-forest | 550 | per lb |
| Chocolate | chocolate | 800 | per lb |
| Cup Cakes | cup-cakes | 30 | per piece |
| Doll Cake | doll-cake | 2000 | per lb |
| Fruit Cake | fruit-cake | 950 | per lb |
| Pastries | pastries | 60 | per piece |
| White Forest | white-forest | 600 | per lb |
| Premium Cakes | premium-cakes | 1000 | per lb |
| Red Velvet | red-velvet | 900 | per lb |
| Vanilla | vanilla | 500 | per lb |

**Brand:** the logo is `public/assets/logo.jpg`. Fonts are Ambit, Lato and a hero display font in `public/fonts`. The accent colour in use is `#603F26` (warm brown). The tagline is "We bake happiness!" and the footer line is "Where Every Bite Feels Like Home".

**Contact (Itahari):** Itahari-5, Dharatoll (on the way to Jyoti School), Itahari, Nepal 56707 · 981-4306104 · namsewal.bakery11@gmail.com · facebook.com/namsewalbakery · instagram.com/namsewalbakery

**Known problems to fix:**
- About half of the product images (76 of 153) are under 600px wide. For example, `assets/black_forest.jpg` is 225×225. They look blurry on modern screens.
- In the data, every product within a category has the same name (for example, every item is called "Black Forest"). There's no flavour, size or weight variation.
- `public/video.mp4` is 854×480, 79 seconds and 7.2 MB. That's low resolution and too heavy for a hero.
- The footer has placeholder template links ("Receivers & Amplifiers", "Accessories", "Pagination"), and the "About Us" heading appears twice.
- There's no Kathmandu branch information anywhere, and no bread category.
- The menu is a flat image: not searchable, not accessible, and it doesn't scale.
- `.history/` (VS Code local-history backups) is committed to git and should be removed and added to `.gitignore`.
- There's no SEO metadata: the `description` is empty and there's no Open Graph image or structured data.

---

## 3. Creative direction

**Concept: "The Living Kitchen".** The whole site is one continuous bake. Each scroll section is a stage of making a cake, and the visitor's progress through the page *is* the recipe.

**Mood:** warm, artisanal and indulgent, with a cinematic polish. Think dark-chocolate and cream tones, soft golden-hour light, and macro food photography with shallow depth of field.

**Palette (define as Tailwind theme tokens):**
| Token | Hex | Use |
|---|---|---|
| `cocoa-950` | `#1A0F0A` | Dark backgrounds, hero |
| `cocoa-700` | `#603F26` | Brand primary (existing) |
| `caramel-400` | `#D4A373` | Accents, highlights, progress |
| `cream-50` | `#FFF8F0` | Light sections, cards |
| `cherry-500` | `#B3261E` | Calls to action, Black Forest cherry moments |
| `pistachio-300` | `#B5C99A` | Success and achievement states |

**Typography:**
- Display: an expressive serif such as "Fraunces" or "Playfair Display" from `next/font/google`, for headlines and big numbers.
- Body: "Inter" or the existing Lato.
- Keep the existing `herofont` only if it still suits the new direction. Otherwise drop it.
- Use a fluid type scale with `clamp()`. Hero headlines run 64–160px.

**Signature visual elements:**
- A flour-dust particle layer that drifts across dark sections.
- Hand-drawn SVG line illustrations (a whisk, a wheat stalk, a rolling pin) that draw in on scroll.
- Grain or noise texture overlays for a printed, artisanal feel.
- A custom cursor on desktop: a small whisk that "stirs" on hover over interactive elements. Hide it on touch devices.
- Magnetic buttons and smooth hover states throughout.

---

## 4. Tech additions

Add only what earns its place:

| Package | Why |
|---|---|
| `gsap` + `ScrollTrigger` | Pinned, scrubbed scroll storytelling. framer-motion stays for component-level and layout animation. |
| `lenis` | Smooth, inertia-based scrolling, synced with the GSAP ticker |
| `@react-three/fiber`, `@react-three/drei`, `three` | The 3D cake builder and the hero cake |
| `zustand` | Builder state and achievements state, persisted to `localStorage` |
| `canvas-confetti` | Celebration bursts on achievements and order completion |
| `sharp` (dev script) | Image optimisation pipeline |

Load anything heavy with `next/dynamic` (`ssr: false`). Three.js only loads on routes that use it.

---

## 5. Site map & pages

### 5.1 `/` Home: "The Bake" (scroll story)

Each chapter is a full-viewport section. Pin and scrub with ScrollTrigger.

1. **Preloader (about 1.5 s maximum):** an oven door with a temperature dial that counts to 180 °C as assets load. Then the door opens and warm light floods the hero. Skip it on repeat visits in the same session.
2. **Hero, "We bake happiness":** a slowly rotating 3D Black Forest cake (R3F) on a dark cocoa background, with cherries and chocolate shavings falling in soft parallax. The headline reveals letter by letter with a clip-path mask. Two calls to action: **"Design your cake"** (goes to the builder) and **"Explore the menu"**. A small scroll cue: a whisk that bobs gently.
3. **Chapter 1, Ingredients:** pinned. Flour, eggs, butter, sugar and cocoa fly in from the edges and settle into a mixing bowl as the visitor scrolls. Short copy about fresh daily ingredients.
4. **Chapter 2, Mix:** batter swirls (an SVG path morph or shader) and a counter ticks up ("10+ categories · 125+ designs · 2 branches").
5. **Chapter 3, Bake:** the oven glow intensifies and the sponge rises (scaleY with an elastic ease). A horizontal-scroll strip shows the **signature categories** with large, high-quality imagery. Each card tilts in 3D toward the cursor and shows its "from NRS ___" price.
6. **Chapter 4, Decorate:** the featured products showcase (see §6). Frosting pipes on with an SVG stroke-dashoffset animation.
7. **Chapter 5, Celebrate:** testimonials or occasions (birthday, anniversary, wedding), a short confetti burst, and a call to action into the builder.
8. **Branches:** a split screen for Itahari and Kathmandu, each with a stylised map card, opening hours, phone and a "Get directions" deep link. On hover, a pin bounces and the branch photo reveals.
9. **Instagram or Facebook wall:** a masonry gallery with staggered reveal.
10. **Footer:** a giant "Namsewal" wordmark that fills the width, real links only, social icons, both branches, and the "Where Every Bite Feels Like Home" line.

### 5.2 `/menu` Interactive menu (replaces the flat image)

- Sticky category pills with an animated underline that slides between active tabs (framer-motion `layoutId`).
- A search box plus filters: category, price range, per-lb or per-piece, and occasion.
- Product grid with a shared-element transition: clicking a card morphs it into the detail modal or page (`layoutId`).
- Each card shows the image, name, price, unit, a "+NRS 300 customisation" note where it applies, and a "Customise this" button that opens the builder preset to that flavour.
- Keep the original menu photo available as a downloadable PDF or image ("Download printable menu").

### 5.3 `/[slug]` Category pages

- A full-bleed hero that uses the category's best image, with a parallax zoom-out on scroll.
- Category story copy, the price block and the unit.
- A product gallery with a lightbox (swipeable on mobile, keyboard-navigable).
- "Pairs well with" cross-sell, and a "Make one like this" call to action into the builder.
- Add `generateStaticParams` and `generateMetadata` so every category page is static and has its own SEO title, description and Open Graph image.

### 5.4 `/build` Cake Studio (the centrepiece)

A guided, game-like flow. The visitor builds the cake step by step and the 3D model updates live.

| Step | Choice | Visual feedback |
|---|---|---|
| 1. Shape | Round, square, heart, tiered (2/3) | The base morphs with a spring animation |
| 2. Size | 1 lb, 2 lb, 3 lb, 5 lb (or pieces for cupcakes) | The cake scales; the price updates live with a count-up |
| 3. Sponge | Vanilla, chocolate, red velvet, fruit | A cut-away slice shows the sponge colour |
| 4. Filling and cream | Whipped cream, chocolate ganache, fruit compote | Layers stack in with a bounce |
| 5. Frosting | Colour picker from an edible-palette swatch set | Animated frosting "pour" over the cake |
| 6. Toppings | Cherries, chocolate shavings, sprinkles, fruits, macarons, candles | Drag and drop onto the cake; items fall with physics and settle |
| 7. Message | Text on the cake (max 30 characters) | The text is "piped" letter by letter in an icing font |
| 8. Pickup | Branch (Itahari or Kathmandu), date and time | Calendar with blocked past dates |
| 9. Review | A summary card and a 360° turntable of the cake | Final price breakdown |

**Pricing logic:** base = the flavour's per-lb price × weight. Add NRS 300 if any customisation is chosen (message, custom colour or extra toppings), as the current data states. Show "Estimated price, final price confirmed by the bakery."

**Ordering (no payment backend):**
- "Send order on WhatsApp" opens a `wa.me` link to the selected branch with a pre-filled order summary.
- Also offer Messenger and a click-to-call button.
- Generate a downloadable PNG "cake card" of the design, rendered from the canvas, so the customer can attach it to the message.

**Game feel:**
- A progress bar shaped like a piping bag that empties as steps complete.
- Satisfying micro-sounds (whisk, pop, ding). They're **off by default**, behind a visible sound toggle.
- Undo, redo and "Surprise me" (a random cake).
- Haptic feedback (`navigator.vibrate`) on mobile where supported.
- Cakes are saved to `localStorage` so a visitor can come back to "My cakes".

**Fallback:** if WebGL is unavailable, or the device is low-power or has reduced motion on, render a layered 2D SVG cake with the same steps.

### 5.5 `/branches` (replaces `/contact`)

- Both branches, each with a lazy-loaded Google Maps embed, address, phone (tap to call), email, opening hours, and an "Open now / Closed" badge computed in Nepal time (UTC+5:45).
- A short contact form or call-to-action buttons (WhatsApp, Messenger, phone).
- Redirect `/contact` to `/branches` permanently.

### 5.6 `/achievements`

A trophy cabinet that shows locked and unlocked badges, with progress rings.

---

## 6. Product showcase requirements

The product showcase must feel as good as a luxury product launch:

- **Hover and touch:** a 3D tilt with perspective, a light sheen sweeping across the image, and a slight image zoom.
- **Scroll reveal:** staggered clip-path "unwrap" reveals, as if a cake box is opening.
- **Featured carousel:** a draggable, inertia-based carousel. The centre item is larger and in focus; side items are blurred and scaled down.
- **Image transitions:** shared-layout morph from a card into its detail view.
- **"Slice" interaction:** on featured cakes, dragging across the image reveals a cross-section image (before/after slider styled as a knife cut).
- **Price chips:** an animated count-up when they enter the viewport.
- Every card is a real link or button: keyboard-focusable, with a visible focus ring.

---

## 7. Achievements system

Store progress in a persisted zustand store. Show a toast for each unlock: the badge flies in, a short confetti burst plays, and an optional sound plays.

| Badge | Trigger |
|---|---|
| 🥚 First Crack | Start the scroll story (pass the Ingredients chapter) |
| 🥣 Master Mixer | Reach the end of the home scroll story |
| 🍒 Cherry Picker | View the Black Forest category |
| 🧭 Explorer | Visit 5 different categories |
| 🗺️ Globetrotter | View both branches |
| 🎂 Cake Architect | Finish a cake in the builder |
| 🎨 Colour Artist | Use 3+ frosting colours across builds |
| 🏗️ Tower Builder | Build a 3-tier cake |
| 🎲 Feeling Lucky | Use "Surprise me" |
| 📨 Order Up | Tap "Send order" |
| 🌙 Midnight Snacker | Visit between 22:00 and 05:00 Nepal time |
| 🏆 Head Baker | Unlock every other badge |

Badges are custom illustrated SVG icons in the brand palette. The emoji above are placeholders only.

---

## 8. Imagery & video

**Imagery rules:**
1. **Product listings use Namsewal's own photos only.** Showing stock photos as products for sale would misrepresent what the bakery actually makes.
2. **Atmosphere and editorial sections** (hero backgrounds, ingredient shots, chapter art) may use high-quality, **properly licensed** stock imagery from Unsplash or Pexels (both free for commercial use). Record each image's source URL and photographer in `data/imageCredits.ts`.
3. **Fixing low-resolution product photos:**
   - Write a `scripts/optimize-images.mjs` (sharp) pipeline that converts images to AVIF and WebP, generates responsive sizes (640/1080/1920), and fixes orientation.
   - List every image under 600px in a report, so the bakery knows which products to reshoot.
   - In the UI, never show a low-resolution image larger than its native size. Use it in smaller tiles, or behind a soft vignette.
   - Optional: AI-upscale (for example Real-ESRGAN) only if the result stays faithful to the real product.
4. Use `next/image` everywhere with correct `sizes`, a blur placeholder, and `priority` only on the hero (LCP) image.
5. Every image has meaningful `alt` text, for example "Two-pound Black Forest cake with cherries and chocolate shavings".

**Hero video:** the current `video.mp4` (480p, 79 s, 7.2 MB) is not suitable as the hero.
- Replace it with a short (8–15 s), seamless-loop, 1080p clip of baking (frosting, cream piping, cutting a slice). Source it from Pexels or Coverr, or better, shoot it in the bakery.
- Encode it as H.264 MP4 plus a WebM (VP9 or AV1) version, under 3 MB, with no audio and a `poster` frame.
- On mobile, or when "Save Data" or reduced motion is on, show only the poster image.
- Move the old video into a "Behind the scenes" section, loaded only on click, if it's worth keeping.

---

## 9. Motion principles

- **Easing:** custom curves, never linear. Use `cubic-bezier(0.22, 1, 0.36, 1)` for entrances and springs for interactive elements.
- **Durations:** 200–400 ms for UI feedback, 600–1200 ms for section reveals. Scroll-scrubbed animations follow the scroll position.
- **Page transitions:** a curtain wipe in cream with the logo mark, using the App Router `template.tsx` plus framer-motion `AnimatePresence`.
- Animate only `transform` and `opacity` (plus `clip-path` sparingly). Never animate layout properties in scroll handlers.
- **Hold 60 fps** on a mid-range phone. Profile with Chrome DevTools at 4× CPU throttle.
- **`prefers-reduced-motion`:** turn off parallax, pinning, particles, smooth scroll and 3D auto-rotation, and replace them with simple fades. All content stays reachable.

---

## 10. Non-negotiables (quality bar)

| Area | Target |
|---|---|
| Lighthouse (mobile) | Performance ≥ 85, Accessibility ≥ 95, Best Practices ≥ 95, SEO 100 |
| Core Web Vitals | LCP < 2.5 s, CLS < 0.1, INP < 200 ms |
| Initial JS (home) | < 200 kB gzipped, excluding the lazily loaded 3D chunk |
| Accessibility | WCAG 2.2 AA: keyboard path through the builder, focus management in modals, ARIA live region for price changes, colour contrast ≥ 4.5:1 |
| Responsive | 360px to 2560px. The builder is fully usable on mobile, with bottom-sheet controls. |
| SEO | Per-page metadata, Open Graph images, `sitemap.ts`, `robots.ts`, and `LocalBusiness`/`Bakery` JSON-LD for **each** branch |
| Browsers | Latest Chrome, Safari (including iOS), Firefox and Samsung Internet |
| Code | Strict TypeScript, no `any`, the existing ESLint and Prettier config passes, `npm run build` clean |

---

## 11. Data model changes

Extend `data/categoryData.ts` (or split it into `data/products.ts` and `data/branches.ts`):

```ts
type Unit = "per_lb" | "per_piece";

type Product = {
  id: string;
  slug: string;
  name: string;           // unique, e.g. "Classic Black Forest", "Cherry Overload Black Forest"
  categorySlug: string;
  price: number;          // NRS
  unit: Unit;
  customizable: boolean;  // +NRS 300 rule
  images: { src: string; alt: string; width: number; height: number }[];
  tags?: ("bestseller" | "new" | "eggless" | "birthday" | "wedding" | "kids")[];
  featured?: boolean;
};

type Branch = {
  id: "itahari" | "kathmandu";
  name: string;
  address: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  hours: { day: number; open: string; close: string }[];
  mapEmbedUrl: string;
  directionsUrl: string;
  geo: { lat: number; lng: number };
};
```

Add a **Breads** category (and other items the bakery sells, such as cookies and savouries) once the bakery provides the product list and photos.

---

## 12. Delivery phases

1. **Foundation:** design tokens, fonts, Lenis + GSAP setup, page transitions, new header and footer, data refactor, image pipeline, remove `.history/`.
2. **Home scroll story:** preloader, hero, chapters 1–5, branches section.
3. **Menu and category pages:** filters, search, shared-element transitions, lightbox, SEO.
4. **Cake Studio:** 2D fallback first, then the 3D builder, the pricing logic and WhatsApp ordering.
5. **Achievements:** store, toasts, trophy page.
6. **Polish:** reduced-motion pass, accessibility audit, Lighthouse tuning, cross-device QA.

Each phase ends with `npm run build` and lint both passing, and a visual check in the browser on desktop and on a mobile viewport.

---

## 13. Information needed from the bakery owner

These are blockers or placeholders until the owner provides them:

- [ ] **Kathmandu branch:** full address, phone, WhatsApp number, email, opening hours and Google Maps location
- [ ] **Itahari branch:** opening hours and WhatsApp number
- [ ] **Bread and other products:** names, prices, units and photos
- [ ] Unique **names** for products (currently every item in a category shares the category name)
- [ ] Is there an **eggless** option? Are there size limits (minimum and maximum lb)? What is the **advance-order lead time** for custom cakes?
- [ ] Higher-resolution originals or a reshoot of products flagged by the image report
- [ ] A better bakery video (frosting, baking, slicing), if possible
- [ ] Customer testimonials (with permission) and real photos of each branch
- [ ] Preferred order channel: WhatsApp, Messenger or phone
