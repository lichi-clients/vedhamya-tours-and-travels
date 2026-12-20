# Vedhamya Tours N Travels — Architecture & Implementation Plan

## 1. Scope & Package Alignment
Based on `Lichi_Digital_Private_Transport_Website_Pricing.docx` (**ADVANCED Package**) and `Vedhamya Tours N Travels- data.docx`:
- **Included:** Custom mobile-responsive customer website, WhatsApp & phone-first enquiry flow, dynamic public content (Fleet, Tours, Services, Explore, Gallery, Reviews, Settings), dedicated Firebase-backed `/admin` dashboard with Auth allowlist, enquiry status tracking, manual confirmation, vehicle/driver assignment, customer auto-creation, driver list, and on-demand ISR revalidation.
- **Explicitly Excluded:** Online payment gateways, instant automated dispatch, live GPS tracking, customer login/accounts, native mobile apps, and unverified/invented prices, seat counts, years in business, or aggregate ratings.

---

## 2. Sitemap

### Public Routes (SSR / ISR with `revalidate = 3600` + on-demand `revalidateTag`)
| Route | Purpose |
|---|---|
| `/` | Home: announcement bar, sticky header, hero + quick-quote form, trust strip, featured fleet, popular tours, services bento grid, Explore Karnataka & South India preview, gallery preview, 4-step booking flow, 5★ Google review marquee, FAQ accordion, About + embedded Google Map, final CTA, rich footer, floating WhatsApp button, mobile sticky bottom bar (Call / WhatsApp / Book). |
| `/fleet` | Full published fleet showcase with category filter (SUV/MUV, Sedan, Tempo Traveller, Bus) and "Get a quote" CTAs. |
| `/fleet/[slug]` | Vehicle detail page: gallery/photo, highlights, ideal trip types, inclusions/notes, direct enquiry CTA. |
| `/tours` | Bengaluru-origin outstation & pilgrimage tour packages with duration & vehicle suggestions ("Get a quote"). |
| `/tours/[slug]` | Tour detail page: highlights, suggested day-by-day itinerary, vehicle options, inclusions/exclusions, enquiry prefill link. |
| `/services` | All transport & travel services (Local & outstation taxi, Tour packages, Airport/railway transfers, Temple & pilgrimage tours, Family/group travel, Corporate/college trips, Wedding & event transport). |
| `/services/[slug]` | Service detail page: overview, suitable vehicles, booking flow, enquiry CTA. |
| `/explore` | Destination guide across Karnataka & neighboring states (Bengaluru & Dasanapura hub, Coorg, Mysuru, Chikmagalur, Belur–Halebidu, Hampi, Ooty/Wayanad, Kerala coast, Tirupati). |
| `/gallery` | Curated photo gallery (Belur group trip, Innova Crysta fleet, Hanuman temple stop, temple darshan, Kerala coast, happy customers with SUV) with category filters & lightbox view. |
| `/about` | Vedhamya Tours N Travels story, Kiran & team commitment, verified Google reviews, Huskur/Dasanapura address, interactive Google Map embed (`13.122134, 77.4307033`). |
| `/book` | Full enquiry & quote request page with `react-hook-form` + `zod` validation (Indian mobile `+91`/10-digit), date pickers, passenger count, trip type, vehicle preference, honeypot anti-spam, Firestore save + instant "Continue on WhatsApp" prefilled button. |
| `/privacy` | Privacy Policy (enquiry data handling, no online payments, WhatsApp/phone contact consent). |
| `/terms` | Terms & Conditions (enquiry-based booking, manual confirmation, driver/toll/state permit clarity). |
| `/not-found` | Custom 404 page with quick links back to Home, Fleet, Tours, and Book. |

### Admin Routes (`/admin`, Protected via Firebase Auth + `ADMIN_EMAILS` Server Verification)
| Route | Purpose |
|---|---|
| `/admin/login` | Email/password Firebase Auth sign-in page (exchanges ID token for HTTP-only `__session` cookie verified server-side). |
| `/admin` | Overview dashboard: KPI cards (New, Pending/Quoted, Confirmed, Total Enquiries) + recent enquiries table + quick actions. |
| `/admin/enquiries` | Full enquiries & bookings table: search, status filter, status updates (`New`, `Contacted`, `Quoted`, `Confirmed`, `Completed`, `Cancelled`), manual confirmation, vehicle + driver assignment, manual quoted amount field, internal notes, CSV export. |
| `/admin/fleet` | Fleet CRUD: add/edit/delete/publish/unpublish vehicles, image path/URL, category, seats (optional/nullable until confirmed), features. |
| `/admin/tours` | Tours CRUD: add/edit/delete/publish/unpublish packages, highlights, suggested duration, itinerary, vehicle options, inclusions/exclusions. |
| `/admin/services` | Services CRUD: add/edit/delete/publish/unpublish services and descriptions. |
| `/admin/customers` | Auto-created customer directory from enquiries (phone/name deduplicated) with linked enquiry history. |
| `/admin/drivers` | Simple driver directory (name, phone, license/vehicle note, active status) used for assigning to enquiries. |
| `/admin/settings` | Site settings (business name, contact person `Kiran`, phone, WhatsApp, address, announcement bar, hero headline/subheadline, SEO defaults, social links) + Testimonials CRUD + Gallery CRUD. |

---

## 3. Data Model (Firestore Collections & `/data/seed/*.json` Fallback)

Every collection supports `createdAt`, `updatedAt` (ISO strings or Firestore timestamps normalized at the data layer), and `published` (boolean) on public content collections.

1. **`settings`** (`docId: "site"`):
   - `businessName`, `tagline`, `contactPerson` ("Kiran"), `phone`, `whatsappNumber`, `email` (optional), `address`, `mapLat`, `mapLng`, `googleMapsUrl`
   - `announcementBarText`, `announcementBarEnabled`
   - `heroHeadline`, `heroSubheadline`, `heroImage`
   - `seoTitle`, `seoDescription`, `socialLinks` (`facebook`, `instagram`, `youtube` — blank unless configured)
2. **`vehicles`**:
   - `id`, `slug`, `name`, `category` (`SUV / MUV` | `Sedan` | `Tempo Traveller` | `Bus`), `tagline`, `description`, `seatsLabel` (e.g., `"Spacious 6/7-seater"` or blank/configurable — never invented for drafts), `acType`, `image`, `features[]`, `idealFor[]`, `published` (boolean; only Toyota Innova Crysta published initially; Dzire, Ertiga, Tempo Traveller, AC Bus seeded as `published: false`), `sortOrder`
3. **`tours`**:
   - `id`, `slug`, `title`, `destination`, `region`, `suggestedDuration`, `summary`, `highlights[]`, `itinerary[]` (`{ day, title, details }`), `vehicleOptions[]`, `inclusions[]`, `exclusions[]`, `image`, `featured`, `published`, `sortOrder`
4. **`services`**:
   - `id`, `slug`, `title`, `shortDescription`, `description`, `icon`, `idealVehicles[]`, `highlights[]`, `image`, `featured`, `published`, `sortOrder`
5. **`enquiries`**:
   - `id`, `referenceCode`, `customerId`, `name`, `mobile`, `pickup`, `destination`, `travelDate`, `returnDate`, `passengers`, `vehiclePreference`, `tripType` (`Outstation Round Trip` | `One-Way Drop` | `Local Package` | `Airport / Railway Transfer` | `Tour Package` | `Wedding / Event`), `message`, `status` (`New` | `Contacted` | `Quoted` | `Confirmed` | `Completed` | `Cancelled`), `quotedAmount`, `assignedVehicleId`, `assignedVehicleName`, `assignedDriverId`, `assignedDriverName`, `assignedDriverPhone`, `notes`, `source` (`hero-quick-quote` | `book-page` | `tour-detail`), `createdAt`, `updatedAt`
6. **`customers`**:
   - `id`, `name`, `mobile`, `lastPickup`, `lastDestination`, `enquiryCount`, `lastEnquiryAt`, `notes`, `createdAt`, `updatedAt`
7. **`drivers`**:
   - `id`, `name`, `phone`, `vehicleSpecialty`, `active`, `notes`, `createdAt`, `updatedAt`
8. **`testimonials`**:
   - `id`, `author`, `badge` (e.g., `"Local Guide"` or `"Google Review"`), `rating` (5), `excerpt`, `routeTag`, `published`, `sortOrder`
9. **`gallery`**:
   - `id`, `title`, `caption`, `category` (`Fleet` | `Pilgrimage` | `Group Trips` | `Coastal & Hills`), `image`, `alt`, `published`, `sortOrder`

**Fallback Strategy:** `src/lib/data/repository.ts` checks if Firebase Admin SDK credentials are configured (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`). When missing, public pages read directly from `/data/seed/*.json`, and local enquiry submissions validate cleanly and return a simulated reference code + WhatsApp link (with an informational note in dev/preview mode).

---

## 4. Media & Assets Plan (`/public/media/photos/`)

All 8 input screenshots inspected:
- **4 Google Review Screenshots** (`103056`, `103108`, plus duplicates in pair): **Not saved as images**; converted into faithful text testimonials in `data/seed/testimonials.json`.
- **5 Real Trip & Fleet Photographs** cropped cleanly (removing Android status/nav bars & edges) and converted to optimized WebP (`hero <= 250 KB`, `cards <= 120 KB`):
  1. `Screenshot_20261208_102940_Google.jpg` → `/public/media/photos/innova-crysta-fleet-hero.webp` (Hero & Fleet: White & grey Toyota Innova Crystas parked on lush green lawn; also a cropped card variant `/public/media/photos/innova-crysta-twin.webp`).
  2. `Screenshot_20261208_102906_Google.jpg` → `/public/media/photos/belur-hoysala-group-trip.webp` (Belur Hoysala temple family/group trip).
  3. `Screenshot_20261208_102955_Google.jpg` → `/public/media/photos/hanuman-temple-pilgrimage.webp` (Black stone Hanuman statue pilgrimage stop).
  4. `Screenshot_20261208_103013_Google.jpg` → `/public/media/photos/karnataka-temple-darshan.webp` (Temple darshan & festive pilgrimage gathering).
  5. `Screenshot_20261208_103039_Google.jpg` → `/public/media/photos/kerala-coast-cliff-view.webp` (Kerala coast scenic cliff & palms — generic caption `"Kerala coast"`, flagged for owner confirmation of Varkala).
  6. `Screenshot_20261208_103120_Google.jpg` → `/public/media/photos/family-travelers-innova-crysta.webp` (Happy customers with white Innova Crysta on hill trip).

---

## 5. Design System & Component Map

### Visual Identity ("Deccan Heritage & Coastal Saffron")
- **Palette (CSS Variables in `globals.css`):**
  - Background / Surface: Warm Sandalwood Off-White `#FAF8F4` (`--background`), Pure Crisp Card `#FFFFFF` (`--card`), Soft Stone `#F1EDE4` (`--muted`)
  - Primary Brand: Deep Temple Indigo-Teal `#0F3D3E` (`--primary`) — authoritative, calm, Karnataka heritage feel
  - Accent CTA: Warm Mysore Saffron / Marigold `#D97706` (`--accent`) with `#B45309` hover
  - Ink: Deep Charcoal `#182224` (`--foreground`), Slate Muted `#4B5B5E` (`--muted-foreground`)
- **Typography (`next/font/google`):**
  - Display: `Plus Jakarta Sans` (bold geometric headings, tight tracking)
  - Body: `Inter` + `Noto Sans Kannada` fallback in CSS font stack
- **Wordmark:** Clean typographic logo `Vedhamya` + sub-label `TOURS N TRAVELS` with a subtle route-dot accent bar (no generic fake emblem).

### Selective UI Library Map
- **shadcn/ui:** `Button`, `Input`, `Select`, `Textarea`, `Dialog`, `Sheet`, `Tabs`, `Accordion`, `Table`, `Badge`, `DropdownMenu`, `Form`, `Card`, `Calendar`, `Popover`, `Sonner` (`Toaster`)
- **Motion (`motion/react`):** Wrapped in `MotionConfig reducedMotion="user"` with subtle scroll reveals (`BlurFade`) and smooth card hover lifts.
- **Lucide React:** All navigation, fleet, trip, contact, and admin icons.
- **Magic UI (selective):** `Marquee` for Google 5★ review cards, `ShimmerButton` for primary CTA, `BentoGrid` for services/why-us, `BlurFade` for section reveals. (No `NumberTicker` for unconfirmed stats since we must never invent numbers.)
- **Aceternity UI (at most 1 hero bg + 1 card hover):** Subtle radial/grid dot-aurora backdrop in the hero (`HeroBackdrop`) and subtle border-glow hover on featured fleet/tour cards.
- **Origin UI:** Clean floating/bordered booking inputs, passenger stepper, and date picker triggers.
- **React Bits:** `SplitText` reveal on hero headline only (no WebGL).

---

## 6. Security, Firebase & Admin Architecture
- **Public Read Path:** Next.js Server Components read published Firestore documents via `firebase-admin` (or seed JSON fallback). No client-side Firestore SDK reads needed on public pages.
- **Enquiry Write Path:** `POST /api/enquiries` (and Server Action) validates payload with `zod` (Indian 10-digit mobile `^[6-9]\d{9}$`, required pickup/destination/date), checks hidden `website` honeypot field, enforces in-memory sliding-window IP rate limit, writes to `enquiries` + upserts `customers` in Firestore using `firebase-admin`, and returns `{ referenceCode, whatsappUrl }`.
- **Admin Auth & Verification:** `/admin/login` authenticates with Firebase Auth Client SDK (`signInWithEmailAndPassword`), sends ID token to `POST /api/admin/session` which verifies token + checks `ADMIN_EMAILS` allowlist via `firebase-admin` and sets an `HttpOnly`, `SameSite=Lax`, `Secure` (prod) session cookie. Every `/admin` Server Component and `/api/admin/*` route verifies the session cookie + `ADMIN_EMAILS` allowlist.
- **On-Demand Revalidation:** Admin mutations call `revalidateTag` (`"fleet"`, `"tours"`, `"services"`, `"settings"`, `"gallery"`, `"testimonials"`) and `revalidatePath` so edits appear immediately on the public site.
- **`firestore.rules`:** Denies all public client reads and writes (`allow read, write: if false;` on public-facing access, with explicit admin email allowlist helpers documented for any direct console/client usage).

---

## 7. Sensible Assumptions & Items to Flag for Owner Confirmation
1. **Kerala coast photo:** Appears to be Varkala cliff; captioned neutrally as `"Kerala coast"` pending owner confirmation.
2. **Kiran's role:** Listed as primary contact person based on Google reviews (Pritam Mukherjee & Shreenivas Shenoy); editable in Admin Settings.
3. **Unpublished draft vehicles:** Only white and grey **Toyota Innova Crysta** are confirmed in photos. Swift Dzire, Maruti Ertiga, Tempo Traveller, and AC Luxury Bus are seeded as `published: false` drafts (without invented seat counts or prices) so Kiran can edit and publish them in `/admin/fleet`.
4. **Pricing & seat counts:** No invented ₹/km rates, package prices, seat capacities, years of experience, or review score averages. All pricing slots say `"Get a quote"` / `"Call for fare"`.
5. **Service coverage & tours:** Seeded with Bengaluru/Dasanapura/Nelamangala local, airport/railway, pilgrimage, corporate, wedding, and popular South India tours (Coorg, Mysuru, Chikmagalur, Belur–Halebidu, Hampi, Ooty/Wayanad, Kerala coast, Tirupati) as editable drafts.
