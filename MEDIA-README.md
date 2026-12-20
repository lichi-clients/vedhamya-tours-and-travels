# Media Inventory — Vedhamya Tours N Travels

Every image in `/public/media/` is converted to optimized WebP and categorized by source (`real` customer/fleet photography vs `generated` scenic landscapes). All images are editable from `/admin` (`Fleet`, `Tours`, `Services`, and `Site Settings`).

---

## 1. Real Photos (`/public/media/photos/`)
Cropped cleanly from the original screenshots provided by Vedhamya Tours N Travels.

| Filename | Dimensions & Size | Source | Where Used |
|---|---|---|---|
| `innova-crysta-fleet-hero.webp` | 1200×896 (101.9 KB) | Real fleet photo | Legacy hero fallback, `/fleet` |
| `innova-crysta-banner-wide.webp` | 1600×900 (115.6 KB) | Real fleet photo (16:9 crop) | Home Hero (desktop full-bleed), `/fleet` PageHero banner |
| `innova-crysta-hero-mobile.webp` | 880×1100 (136.6 KB) | Real fleet photo (4:5 crop) | Home Hero (mobile 4:5 focal background) |
| `innova-crysta-twin.webp` | 900×582 (66.3 KB) | Real fleet photo | `Toyota Innova Crysta` vehicle card, `Local & Outstation Taxi` service card, Gallery |
| `belur-hoysala-group-trip.webp` | 960×402 (54.5 KB) | Real Belur trip photo | `Belur–Halebidu` tour card (`contain` + blur backdrop), `Family & Group Travel` service, Explore, Gallery |
| `family-travelers-innova-crysta.webp` | 760×977 (116.4 KB) | Real customer + car photo | `/about` PageHero banner (`contain` + blur backdrop), Gallery |
| `hanuman-temple-pilgrimage.webp` | 760×787 (29.8 KB) | Real pilgrimage photo | Gallery (`Pilgrimage`), `/tours` & pilgrimage highlights |
| `karnataka-temple-darshan.webp` | 780×840 (106.0 KB) | Real temple darshan photo | `Temple & Pilgrimage Tours` service card (`contain`), Explore, Gallery |
| `kerala-coast-cliff-view.webp` | 960×718 (93.1 KB) | Real Kerala coast photo | `Kerala Coast` tour card, Explore, Gallery (Note: captioned neutrally as `"Kerala coast"`, pending confirmation of Varkala) |

---

## 2. Generated Scenic Landscapes (`/public/media/generated/`)
Photorealistic, warm natural light scenic landscapes only (zero generated vehicles, drivers, customers, crowds, logos, or text). Marked `source: "generated"` in seed JSON so you can replace any of them with your own trip photos in `/admin` anytime.

| Filename | Dimensions & Size | Source | Where Used |
|---|---|---|---|
| `coorg-hills.webp` | 960×720 (98.8 KB) | Generated | `Coorg Coffee Hills` tour card & tour detail PageHero; Explore |
| `mysuru-palace-garden.webp` | 960×720 (95.2 KB) | Generated | `Mysuru Royal Palace` tour card & tour detail PageHero |
| `chikmagalur-peaks.webp` | 960×720 (98.0 KB) | Generated | `Chikmagalur` tour card & tour detail PageHero |
| `hampi-boulders-heritage.webp` | 960×720 (93.5 KB) | Generated | `Hampi` tour card & tour detail PageHero; Explore |
| `ooty-wayanad-tea.webp` | 960×720 (95.1 KB) | Generated | `Ooty & Wayanad` tour card & tour detail PageHero |
| `tirupati-temple-hills.webp` | 960×720 (94.5 KB) | Generated | `Tirupati` tour card & tour detail PageHero; Explore |
| `airport-twilight-road.webp` | 960×720 (96.3 KB) | Generated | `Airport & Railway Transfers` service card & detail PageHero |
| `wedding-floral-arch.webp` | 960×720 (94.8 KB) | Generated | `Wedding & Family Event Transport` service card & detail PageHero |
| `highway-roadtrip-banner.webp` | 1920×1080 (164.6 KB) | Generated | `/services`, `/book`, `Corporate Trips`, Home Final CTA & Reviews subtle backdrop |
| `karnataka-landscape-banner.webp` | 1920×1080 (173.4 KB) | Generated | `/tours`, `/explore`, `Customized Tour Packages` service card & Footer subtle texture |
