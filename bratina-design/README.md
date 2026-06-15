# Bratina Design — Series 01

A cinematic, single-page landing concept for **Bratina Design**, a premium
phone-case brand. Built as a designed digital product campaign rather than an
ecommerce template — dark, atmospheric, and interaction-led.

## Run it

It's static. Open `index.html` directly, or serve the folder:

```bash
cd bratina-design
python3 -m http.server 8000
# visit http://localhost:8000
```

## Visual direction

- **Atmosphere** — blue-black gradient field, two drifting glow orbs, a masked
  grid, and a fine film grain for depth.
- **Central hero** — a CSS-built iPhone + case mockup floating mid-screen, with
  a levitation loop, breathing halo, MagSafe ring, camera island, and a sweeping
  glass sheen.
- **Floating callouts** — technical labels (MagSafe ready, Premium texture,
  Shock protection, Precision fit) pinned around the product with pulsing nodes
  and connector lines.
- **Typography** — Sora (display) + Space Grotesk (mono accents), large negative
  space, gradient-clipped emphasis words.

## Interaction layer (`script.js`)

- Cursor-following ambient glow (fine pointers only).
- Mouse + scroll parallax across atmosphere, callouts, and a 3D tilt on the phone.
- Staggered scroll reveals via `IntersectionObserver`.
- Hero stage fades and blurs out as you scroll past it.
- Collection rail is drag-, wheel-, and touch-scrollable (a premium horizontal
  showcase, not a grid).
- Spotlight that tracks the cursor across the story feature cards.
- Top scroll-progress rail and a nav that condenses on scroll.
- Fully respects `prefers-reduced-motion`.

## Structure

1. **Hero** — immersive floating product scene, short headline, minimal CTA.
2. **Story** — material / fit / protection / finish told through visual callouts.
3. **Collection** — four finishes in a horizontal cinematic showcase.
4. **Shop** — final CTA with strong hierarchy and a glow-lit focal point.

No build step, no dependencies — just `index.html`, `styles.css`, `script.js`.
