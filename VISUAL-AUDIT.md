# Visual Audit — Vedhamya Tours N Travels

> **Audit Method:** Chrome DevTools browser tool could not connect (`DevToolsActivePort` not found in `C:\Users\HP\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`), so this Phase 1 audit was conducted by inspecting every route component, CSS aspect-ratio container, and actual WebP dimensions/ratios in `/public/media/photos/`.

---

## 1. Image Dimension & Cropping Findings (Before)

| Image File | Natural Size & Ratio | Where Used & Container Ratio | Visual Issue | Status |
|---|---|---|---|---|
| `family-travelers-innova-crysta.webp` | `760 × 977` (**0.78 portrait**) | `TourCard` (`16:10` = `1.60`) for Coorg & Ooty/Wayanad; `Explore` (`16:9` = `1.78`); `GalleryGrid` (`4:3` = `1.33`) | Portrait photo forced into wide landscape boxes with `object-cover` and default `50% 50%` center focal point — **cuts off travelers' heads and lower body/car wheels**. | [x] Fixed (`GalleryGrid` masonry keeps natural 0.78 ratio; `/about` `PageHero` uses `imageFit="contain"` + `focalPoint="50% 25%"`; Coorg/Ooty tours use scenic landscape images) |
| `hanuman-temple-pilgrimage.webp` | `760 × 787` (**0.97 portrait**) | `TourCard` (`16:10`) for Hampi & Tirupati; `GalleryGrid` (`4:3`) | Square/portrait statue centered at `50% 50%` in `16:10` — **slices the top of Hanuman's crown and base pedestal**. | [x] Fixed (`GalleryGrid` masonry preserves natural 0.97 ratio; Hampi & Tirupati tours use dedicated scenic images) |
| `karnataka-temple-darshan.webp` | `780 × 840` (**0.93 portrait**) | `TourCard` (`16:10`) for Mysuru; `Explore` (`16:9`); `GalleryGrid` (`4:3`) | Portrait darshan photo inside landscape `16:10`/`16:9` — **cuts off upper temple roof eaves and lower devotees**. | [x] Fixed (`ServiceCard` uses `imageFit="contain"` + `focalPoint="50% 35%"`; `GalleryGrid` masonry keeps natural ratio; Mysuru uses scenic palace garden) |
| `belur-hoysala-group-trip.webp` | `960 × 402` (**2.39 ultra-wide**) | `TourCard` (`16:10`) for Belur-Halebidu; `Explore` (`16:9`); `GalleryGrid` (`4:3`) | Ultra-wide group photo cropped inside `4:3` (`1.33`) / `16:10` (`1.60`) with `object-cover` — **clips outer edges of group travelers and temple pillars**. | [x] Fixed (`TourCard`, `ServiceCard`, and `Explore` use `SmartImage` with `imageFit="contain"` + blur backdrop; `GalleryGrid` masonry preserves 2.39 ratio) |
| `innova-crysta-twin.webp` | `900 × 582` (**1.55 landscape**) | `VehicleCard` (`16:10` = `1.60`), `GalleryGrid` (`4:3` = `1.33`), `TourCard` for Chikmagalur | Fits `16:10` well, but in `4:3` gallery tile the outer corners of the two Innova Crystas sit close to horizontal edges; Chikmagalur tour reuses car photo instead of hills scenery. | [x] Fixed (`VehicleCard` sets `focalPoint="50% 58%"`; `GalleryGrid` uses natural 1.55 ratio; Chikmagalur uses `chikmagalur-peaks.webp`) |
| `innova-crysta-fleet-hero.webp` | `1200 × 896` (**1.34 landscape**) | Home Hero (`16:10` inset card) & `/fleet/[slug]` | Sits as an inset card in the Hero instead of a full-bleed hero banner; `16:10` slightly tight vertically. | [x] Fixed (added `innova-crysta-banner-wide.webp` 16:9 for desktop hero & `/fleet` banner, plus `innova-crysta-hero-mobile.webp` 4:5 for mobile hero) |
| `kerala-coast-cliff-view.webp` | `960 × 718` (**1.34 landscape**) | `TourCard` (`16:10`) for Kerala Coast; `GalleryGrid` (`4:3`) | Fits `4:3` cleanly; slight vertical crop in `16:10` — switching TourCard to `4:3` matches naturally. | [x] Fixed (`TourCard` & `Explore` cards updated to `aspect-[4/3]`) |

---

## 2. Missing Imagery & Flat Page Headers (Before)

| Route / Section | Issue Found | Status |
|---|---|---|
| `/` Home Hero | Plain `#f3efe5` radial-dot background with hero photo trapped in a left-column box; needs full-bleed photo hero with dark-to-transparent contrast scrim, bold typography, glassmorphic quick-quote card, and mobile-visible CTAs above the fold. | [x] Fixed |
| `/` Services Bento Grid & `/services` | **Zero images on service cards** (only small Lucide icons on plain cards). | [x] Fixed |
| `/` How Booking Works | Plain white cards with no dotted route connector or subtle texture/backdrop. | [x] Fixed |
| `/` Reviews & Final CTA | Plain background behind Reviews; solid flat gradient on Final CTA with no scenic road/travel background photo. | [x] Fixed |
| `/` Tours (Coorg, Mysuru, Chikmagalur, Hampi, Ooty/Wayanad, Tirupati) | Reusing the same 4 photos (including portrait people/car shots) instead of dedicated scenic destination visuals. | [x] Fixed |
| `/fleet` & `/fleet/[slug]` | No `PageHero` banner header; starts directly on padded text. | [x] Fixed |
| `/tours` & `/tours/[slug]` | No `PageHero` banner header; `/tours/[slug]` lacked a full-bleed destination hero banner. | [x] Fixed |
| `/services` & `/services/[slug]` | No `PageHero` banner header; `/services` cards lacked top images. | [x] Fixed |
| `/explore` | No `PageHero` banner header; Explore cards used `16:9` `object-cover` on portrait photos (`family-travelers`, `belur`). | [x] Fixed |
| `/gallery` | Fixed `4:3` uniform grid (`GalleryGrid`) crops portrait (`0.78`) and ultra-wide (`2.39`) real photos instead of natural-ratio masonry (`columns-1 sm:columns-2 lg:columns-3`). | [x] Fixed |
| `/about` | No `PageHero` banner header showcasing the real group/customer trip photo. | [x] Fixed |
| `/book` | Plain background behind the booking form; needs warm road-trip `PageHero` + atmospheric backdrop. | [x] Fixed |
| `/privacy`, `/terms`, `404` | Plain text headers with no subtle patterned `PageHero` banner. | [x] Fixed |
| `SiteFooter` | Solid `bg-primary` without faint background imagery or prominent Call/WhatsApp quick-action pills. | [x] Fixed |

---

## 3. Target Fixes Plan (Phases 2–5)
1. **Optional Image Framing Controls:** Add optional `focalPoint?: string` and `imageFit?: "cover" | "contain"` + optional `source?: "real" | "generated"` to `types.ts`, `validations.ts`, seed JSONs, `VehicleCard`, `TourCard`, `ServiceCard`, `GalleryGrid`, and admin forms.
2. **Consistent Aspect Ratios & Safe Framing:**
   - Vehicle cards: `16:10` with `focalPoint` centered on vehicles (`50% 58%`) or blurred backdrop + `object-contain` for tight shots.
   - Tour cards: `4:3` with scenic landscape images (`source: "generated"` for Coorg, Mysuru, Chikmagalur, Hampi, Ooty/Wayanad, Tirupati; real Belur & Kerala photos for Belur & Kerala).
   - Belur ultra-wide (`2.39`) & portrait real photos (`family-travelers`, `hanuman`, `darshan`): use blurred backdrop + `object-contain` or natural aspect masonry in Gallery so **zero faces, statue crowns, temple roofs, or car wheels are ever cut off**.
3. **Reusable `PageHero` + Section Polish:** Full-bleed `PageHero` across all public routes, SVG wave dividers, dotted route line in "How booking works", photo-backed Reviews & Final CTA & Footer, and service card photography.
