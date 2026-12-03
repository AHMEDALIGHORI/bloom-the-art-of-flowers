<div align="center">

# 🌸 BLOOM — The Art of Flowers

### *Let Your Feelings Bloom.*

**A cinematic luxury floral boutique experience crafted with Next.js App Router, GSAP, Lenis, Tailwind CSS & Google Flow AI.**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger-88CE02?style=for-the-badge&logo=greensock&logoColor=black)](https://gsap.com/)
[![Google Flow AI](https://img.shields.io/badge/Assets-Google_Flow_AI-C5A46D?style=for-the-badge&logo=google&logoColor=white)](https://labs.google/fx/tools/flow)

*Every swipe unlocks a floral universe. Every scroll feels like a luxury floral commercial.*

</div>

---

## ✨ Experience Overview

**BLOOM** is an editorial, reel-ready luxury frontend showcase designed around tactile motion, botanical storytelling, and couture visual craft. Rather than a conventional e-commerce grid, every section behaves like an interactive fashion film—combining custom studio-lit floral photography, a scroll-scrubbed 1080p blooming macro rosebud video, and choreographed GSAP timelines.

### 🎬 Key Interactive Chapters

| Chapter | Experience & Motion Craft |
| :--- | :--- |
| **00 · Blooming Intro Preloader** | A 2.5s animated rosebud unfolds petal-by-petal into the `BLOOM` wordmark while preloading hero and adjacent bouquets. |
| **01 · Six Floral Universes & Petal Storm** | Full-screen floating bouquets (65–80vh) over oversized editorial typography. Swiping, dragging, clicking arrows, or pressing keyboard arrows unleashes a **3-layer individual petal vortex**, morphing the entire color world in a coordinated 1.45s GSAP timeline. |
| **02 · Scroll-Controlled Rosebud Bloom** | A pinned 1080p macro rosebud video scrubbed forward and backward with scroll progress (*"Beautiful things take time to bloom."*), followed by a 4-chapter parallax brand story. |
| **03 · Pinned Horizontal Collection** | Vertical scrolling glides seamlessly through 6 full-screen editorial compositions (*"Six flowers. Infinite feelings."*). |
| **04 · Interactive Bouquet Atelier & Gift Wrapping** | Select photorealistic isolated stems to arc them into the vessel with petal bursts—then trigger **Wrap My Bouquet** for a folding cotton-paper animation, satin ribbon bow, and personalized *"Wrapped with love."* gift tag across 3 luxury wrap styles. |
| **05 · Editorial Finale & Growing Footer** | Floriography (*Language of Flowers*), 6 Occasion Campaigns, a scroll-driven **Petal Waterfall** (*"Let life bloom."*), the 6-bouquet Grand Finale, and a giant `bloom.` footer with flowers growing into view. |

---

## 🎨 Design System & Art Direction

### Core Luxury Palette

| Token | Hex | Role |
| :--- | :--- | :--- |
| **Maison Burgundy** | `#792B43` | Primary brand depth, luxury CTAs & accents |
| **Silk Blush** | `#ECA8BA` | Poetic italic highlights & romantic warmth |
| **Archival Ivory** | `#FFF8F1` | Primary editorial typography & paper surfaces |
| **Botanical Green** | `#52634B` | Organic stem balance & sage linen wrapping |
| **Gilded Gold** | `#C5A46D` | Chapter eyebrows, Hairlines, BorderBeam & trim |

### Typography
- **Display / Editorial Serif**: `Cormorant Garamond` — expressive luxury headlines, italicized poetry, oversized background wordmarks.
- **UI / Body Sans**: `Manrope` — crisp micro-labels, tracked uppercase eyebrows, and readable editorial captions.

### The Six Floral Universes

| # | Universe | Palette | Poetic Meaning | Signature Quote |
| :---: | :--- | :--- | :--- | :--- |
| **01** | **Eternal Roses** | `#590D22` · `#A4133C` · `#FFB3C1` | Love | *"Love in full bloom."* |
| **02** | **Peony Dreams** | `#B76E79` · `#ECA8BA` · `#FFF0F5` | Romance | *"Softness in every petal."* |
| **03** | **Golden Sunshine** | `#C98B19` · `#F8C537` · `#FFF1B8` | Happiness | *"Send a little sunshine."* |
| **04** | **Lavender Whisper** | `#493267` · `#9676BA` · `#E8DDF5` | Calm | *"Beauty in the quiet."* |
| **05** | **Ivory Elegance** | `#52634B` · `#DCDDC9` · `#FFF9EE` | Elegance | *"Purity in every bloom."* |
| **06** | **Tulip Symphony** | `#D85C55` · `#FFA98E` · `#FFE5D5` | Affection | *"Every moment deserves flowers."* |

---

## 🛠️ Tech Stack & Architecture

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling & UI Craft**: Tailwind CSS v4, custom Magic UI & React Bits inspired micro-primitives (`ShimmerButton`, `BorderBeam`, `BlurText`, `FloralMarquee`)
- **Motion & Smooth Scroll**: GSAP + ScrollTrigger, Lenis Smooth Scroll, GPU-composited transforms, `prefers-reduced-motion` fallbacks & offscreen particle pausing
- **AI Visual & Media Pipeline**:
  - **Google Flow AI** (`Nano Banana Pro` for 2K studio bouquets, isolated stems, separated petal sheets, brand story photography & wrapped states; `Omni 1.2 Flash` for the 1080p macro rosebud bloom video)
  - **Sharp Asset Processor** (`scripts/process-assets.mjs`): Flood-fill studio background & floor-shadow removal, edge color decontamination, and connected-component extraction isolating **48 individual petals** (8 per universe)
  - **Automated 9:16 Showcase Reel Pipeline** (`scripts/record-reel.mjs` + `scripts/compose-audio.mjs`): Playwright + FFmpeg full-bleed `1080×1920` Director's Cut with custom cue-synced stereo soundtrack

---

## 📁 Project Structure

```text
bloom/
├── public/assets/
│   ├── bouquets/        # 6 transparent WebP studio bouquets
│   ├── flowers/         # 6 transparent WebP isolated stems
│   ├── petals/          # 48 isolated individual petal WebPs (6 folders × 8 petals)
│   ├── story/           # 4 editorial brand story scenes (16:9 WebP)
│   ├── wrapping/        # 3 transparent WebP gift-wrapped bouquets
│   └── videos/          # 1080p macro rosebud blooming video (rose-bloom.mp4)
├── scripts/
│   ├── process-assets.mjs   # Studio cutout, shadow cleanup & petal extractor
│   ├── record-reel.mjs      # 9:16 vertical Director's Cut Playwright capture
│   └── compose-audio.mjs    # Cue-synced stereo ambient soundtrack synthesizer
├── reel-output/
│   └── BLOOM-Showcase-Reel-9x16.mp4   # Mastered 1080×1920 H.264 showcase reel
└── src/
    ├── app/
    │   ├── layout.tsx       # Cormorant Garamond + Manrope Google Fonts & metadata
    │   ├── globals.css      # Brand tokens, grain overlay, GPU helpers & keyframes
    │   └── page.tsx         # Full orchestrated BLOOM experience
    ├── data/
    │   └── bloomData.ts     # All 6 universes, palettes, story chapters & occasions
    └── components/
        ├── SmoothScroll.tsx
        ├── IntroPreloader.tsx
        ├── Navbar.tsx
        ├── HeroFloralUniverses.tsx
        ├── ScrollBloomStory.tsx
        ├── HorizontalCollection.tsx
        ├── BouquetBuilder.tsx
        ├── EditorialSections.tsx
        ├── AnimatedFooter.tsx
        └── ui/AnimatedPrimitives.tsx
```

---

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Optional Production & Reel Commands

```bash
# Build for production
npm run build

# Re-process raw studio assets into clean transparent WebPs & isolated petals
node scripts/process-assets.mjs

# Re-capture the 9:16 vertical showcase reel & cue-synced soundtrack
node scripts/record-reel.mjs
node scripts/compose-audio.mjs
```

---

## ⚡ Performance & Accessibility

- **Smart Asset Preloading**: Hero and adjacent floral universe bouquets preload immediately; secondary sections lazy-load smoothly.
- **Zero-Bloat Transparency**: All studio assets are compressed into alpha-preserved WebP with decontaminated edges.
- **Offscreen Pausing**: `IntersectionObserver` pauses hero petal drift tweens when scrolled out of view.
- **Reduced Motion**: Respects `prefers-reduced-motion: reduce` across Lenis, GSAP timelines, and CSS animations.

---

<div align="center">

*Good things grow with love.* 🌸

**BLOOM — The Art of Flowers**

</div>
