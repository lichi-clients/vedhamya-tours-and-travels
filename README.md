# Vedhamya Tours N Travels — Customer Website & Admin Dashboard

Production Next.js (App Router + TypeScript + Tailwind CSS v4) web application for **Vedhamya Tours N Travels** (Huskur, Dasanapura, Bengaluru), built to the **Advanced Package** specification:

- **Public Customer Website:** Responsive mobile-first showcase of verified vehicles, South India tour packages, transport services, Karnataka destination guide, trip photo gallery, 5★ Google customer reviews, embedded Google Map, and WhatsApp-first enquiry forms (with Indian mobile validation, honeypot spam protection, and IP rate limiting).
- **Admin Dashboard (`/admin`):** Protected by Firebase Auth (Email/Password) + server-verified HTTP-only session cookie + `ADMIN_EMAILS` allowlist. Includes Dashboard KPIs, Enquiries & Bookings management (status tracking, manual quotes, vehicle/driver assignment, manual confirmation, CSV export), Fleet CRUD (with unpublished drafts ready to publish), Tours CRUD, Services CRUD, auto-created Customers & history, Drivers directory, and Site Settings / Reviews / Gallery with on-demand cache revalidation.
- **Zero-Config Local Preview:** Runs immediately without Firebase credentials by falling back to local seed JSON files in `data/seed/*.json`.

---

## 1. Local Setup & Instant Preview

1. **Install dependencies:**
   ```bash
   npm install
   ```
   *(On Windows PowerShell if `npm.ps1` is blocked by execution policy, use `npm.cmd install`.)*

2. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000). Without `.env.local`, the public site runs cleanly on `data/seed/*.json`, and enquiry submissions validate and generate a reference code + prefilled WhatsApp link in preview mode.

3. **Lint & Production Build:**
   ```bash
   npm run lint
   npm run build
   npm run start
   ```

---

## 2. Firebase Setup (Spark Free Plan — No Card Required)

### Step A: Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and click **Create a project**.
2. Name it (e.g., `vedhamya-tours-travels`) and finish creation on the **Spark (Free)** plan.

### Step B: Enable Cloud Firestore & Security Rules
1. In the left sidebar, open **Build → Firestore Database** → **Create database**.
2. Choose **Start in production mode** and select `asia-south1 (Mumbai)` (recommended for Bengaluru latency).
3. Under the **Rules** tab, paste the contents of [`firestore.rules`](./firestore.rules) and click **Publish**.
   - Public visitors never read/write Firestore directly from the browser; all reads happen server-side via Next.js Cache Components (`'use cache'`) and all enquiry writes go through `POST /api/enquiries`.

### Step C: Enable Firebase Authentication (Admin Only)
1. Open **Build → Authentication** → **Get started**.
2. Enable **Email/Password** under **Sign-in method**.
3. Go to the **Users** tab → **Add user**, and create Kiran's admin login email and password.
4. Add that exact email address to `ADMIN_EMAILS` in `.env.local` (and in Vercel Environment Variables).

### Step D: Get Web SDK Config (for `/admin/login`)
1. Open **Project Settings** (gear icon) → **General** → **Your apps** → click the **Web (`</>`)** icon.
2. Register the app and copy the `firebaseConfig` values into `.env.local`:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`

### Step E: Generate Service Account Key (for Server-Side Admin SDK)
1. Open **Project Settings** → **Service accounts** → **Generate new private key**.
2. Download the JSON file (**never commit this file** — it is excluded by `.gitignore`).
3. Copy these three fields from the JSON into `.env.local`:
   - `FIREBASE_PROJECT_ID` ← `project_id`
   - `FIREBASE_CLIENT_EMAIL` ← `client_email`
   - `FIREBASE_PRIVATE_KEY` ← `private_key` (keep quotes around it; newlines as `\n`)

### Step F: Seed Initial Data into Firestore
Once `.env.local` is saved, run:
```bash
npm run seed
```
This runs `scripts/seed-firestore.ts` and populates `settings`, `vehicles`, `tours`, `services`, `testimonials`, `gallery`, and `drivers` from `data/seed/*.json`.

---

## 3. Environment Variables Reference

Copy `.env.example` to `.env.local` and fill in values:

| Variable | Scope | Description |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Public (Admin Login) | Firebase Web API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Public (Admin Login) | `<project-id>.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Public (Admin Login) | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Public (Admin Login) | Firebase Web app ID |
| `FIREBASE_PROJECT_ID` | Server-only | Firebase Admin SDK project ID |
| `FIREBASE_CLIENT_EMAIL` | Server-only | Service account email |
| `FIREBASE_PRIVATE_KEY` | Server-only | Service account PEM private key (`\n` escaped) |
| `ADMIN_EMAILS` | Server-only | Comma-separated allowlist of admin emails |
| `SESSION_SECRET` | Server-only | Random 32+ char secret for signing `__vedhamya_admin` cookie |
| `NEXT_PUBLIC_SITE_URL` | Public | Production canonical URL (e.g., `https://vedhamyatravels.in`) |
| `CLOUDINARY_CLOUD_NAME` | Server-only | Cloudinary cloud name for admin photo uploads (free plan) |
| `CLOUDINARY_API_KEY` | Server-only | Cloudinary API key (server-side signed uploads only) |
| `CLOUDINARY_API_SECRET` | Server-only | Cloudinary API secret (**never** prefix with `NEXT_PUBLIC_`) |

---

## 3A. Cloudinary Image Upload Setup (Free Plan — No Card Required)

Admin forms for **Fleet**, **Tours**, **Services**, **Site Settings (Hero)**, and **Gallery** include an **Upload image** button with automatic client-side WebP optimization (max 1920px longest side, ≤ 1.5 MB) and a visual focal-point picker.

1. Create a free account at [Cloudinary](https://cloudinary.com/) (25 monthly credits, up to 10 MB per image on the free plan; no credit card required).
2. From the Cloudinary **Dashboard**, copy:
   - **Cloud name** → `CLOUDINARY_CLOUD_NAME`
   - **API Key** → `CLOUDINARY_API_KEY`
   - **API Secret** → `CLOUDINARY_API_SECRET`
3. Add those 3 variables to `.env.local` for local development **and** to **Vercel Project Settings → Environment Variables** for production.
4. **How uploads work:**
   - When you click **Upload image** (or drag-and-drop), your browser first resizes and converts the photo to WebP, then uploads it to `POST /api/admin/upload`.
   - The server verifies your admin session cookie, checks the file's magic bytes (only genuine JPEG, PNG, and WebP up to 8 MB are allowed), signs the request with `CLOUDINARY_API_SECRET` via SHA-1, and stores the image under `vedhamya/<folder>` in Cloudinary.
   - Public pages deliver Cloudinary images with automatic format/quality optimization (`f_auto,q_auto`).
   - If Cloudinary env vars are not set yet, the upload box shows a notice and automatically opens the **Advanced** manual path/URL input so existing `/media/...` paths and URLs continue to work without crashing.

---

## 4. Managing Content & Enquiries in `/admin`

1. Visit `/admin/login` and sign in with your allowlisted Firebase email/password.
2. **Enquiries & Bookings (`/admin/enquiries`):** Search/filter enquiries, update status (`New` → `Contacted` → `Quoted` → `Confirmed` → `Completed`), enter a manual quoted amount, assign a vehicle & driver, click **Confirm Booking Manually**, message the customer on WhatsApp in one click, or **Export CSV**.
3. **Fleet (`/admin/fleet`):** **Toyota Innova Crysta** is published live. **Maruti Swift Dzire**, **Maruti Ertiga**, **Force Tempo Traveller**, and **AC Private Tour Bus** are saved as **Unpublished Drafts**—open any draft to add verified seat counts, photos, and click **Publish Live**.
4. **Tours & Services (`/admin/tours`, `/admin/services`):** Edit draft itineraries, highlights, inclusions/exclusions, or add new packages.
5. **Site Settings (`/admin/settings`):** Update phone, WhatsApp number, contact person (`Kiran`), announcement bar, hero copy, SEO metadata, Google reviews, and gallery items. Saving automatically triggers Next.js on-demand cache revalidation so changes reflect on the public website.

---

## 5. Deploying to Vercel

1. Push your repository to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com/).
3. Under **Project Settings → Environment Variables**, add all variables from `.env.local` (including `FIREBASE_PRIVATE_KEY`, `ADMIN_EMAILS`, `SESSION_SECRET`, and `NEXT_PUBLIC_SITE_URL`).
4. Deploy. Vercel automatically builds Next.js App Router, serves optimized WebP images from `/public/media/photos/`, and runs server-side ISR caching & API routes.
