import { z } from "zod";

/** Validates standard Indian 10-digit mobile numbers (optional +91 / 0 prefix). */
export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export const indianMobileSchema = z
  .string()
  .trim()
  .transform(normalizeIndianMobile)
  .refine((val) => /^[6-9]\d{9}$/.test(val), {
    message: "Enter a valid 10-digit Indian mobile number",
  });

export const tripTypeValues = [
  "Outstation Round Trip",
  "One-Way Drop",
  "Local Bengaluru Package",
  "Airport / Railway Transfer",
  "Tour Package",
  "Wedding / Event",
] as const;

export const enquiryStatusValues = [
  "New",
  "Contacted",
  "Quoted",
  "Confirmed",
  "Completed",
  "Cancelled",
] as const;

export const enquirySubmissionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name")
    .max(80, "Name is too long"),
  mobile: indianMobileSchema,
  pickup: z
    .string()
    .trim()
    .min(2, "Enter pickup location")
    .max(140, "Pickup location is too long"),
  destination: z
    .string()
    .trim()
    .min(2, "Enter destination")
    .max(140, "Destination is too long"),
  travelDate: z
    .string()
    .trim()
    .min(4, "Select a travel date")
    .max(30, "Invalid date"),
  returnDate: z.string().trim().max(30).optional().default(""),
  passengers: z.coerce
    .number()
    .int()
    .min(1, "At least 1 passenger")
    .max(65, "For 65+ guests, please mention split buses in message"),
  vehiclePreference: z.string().trim().max(80).default("Any Suitable Vehicle"),
  tripType: z.enum(tripTypeValues).default("Outstation Round Trip"),
  message: z.string().trim().max(800, "Message is too long").optional().default(""),
  source: z.string().trim().max(40).optional().default("book-page"),
  // Honeypot field — must stay empty for real human submissions
  website: z.string().max(120).optional().default(""),
});

export type EnquirySubmissionInput = z.input<typeof enquirySubmissionSchema>;
export type EnquirySubmissionParsed = z.infer<typeof enquirySubmissionSchema>;

export const adminEnquiryUpdateSchema = z.object({
  status: z.enum(enquiryStatusValues).optional(),
  quotedAmount: z.string().trim().max(60).optional(),
  assignedVehicleId: z.string().trim().max(80).optional(),
  assignedVehicleName: z.string().trim().max(120).optional(),
  assignedDriverId: z.string().trim().max(80).optional(),
  assignedDriverName: z.string().trim().max(80).optional(),
  assignedDriverPhone: z.string().trim().max(20).optional(),
  notes: z.string().trim().max(1000).optional(),
});

const imagePathOrUrlSchema = z
  .string()
  .trim()
  .min(1, "Please upload or provide an image")
  .max(500, "Image path or URL is too long")
  .refine(
    (val) => val.startsWith("/") || /^https:\/\/.+/i.test(val),
    "Image must be a /media/... path or an https:// URL"
  );

const optionalImageMeta = {
  focalPoint: z.string().trim().max(40).optional(),
  imageFit: z.enum(["cover", "contain"]).optional(),
  source: z.enum(["real", "generated"]).optional(),
};

export const vehicleSchema = z.object({
  slug: z.string().trim().min(2).max(100),
  name: z.string().trim().min(2).max(100),
  category: z.enum(["SUV / MUV", "Sedan", "Tempo Traveller", "Bus"]),
  tagline: z.string().trim().min(2).max(160),
  description: z.string().trim().min(10).max(2000),
  seats: z.union([z.coerce.number().int().min(1).max(60), z.null()]).optional(),
  seatsLabel: z.string().trim().max(60).optional().default(""),
  acType: z.string().trim().min(2).max(60),
  luggageNote: z.string().trim().max(120).optional().default(""),
  image: imagePathOrUrlSchema,
  images: z.array(imagePathOrUrlSchema).max(10).optional(),
  ...optionalImageMeta,
  features: z.array(z.string().trim().min(1)).default([]),
  idealFor: z.array(z.string().trim().min(1)).default([]),
  fareLabel: z.string().trim().min(2).max(60).default("Call for fare"),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(10),
});

export const tourSchema = z.object({
  slug: z.string().trim().min(2).max(100),
  title: z.string().trim().min(2).max(120),
  destination: z.string().trim().min(2).max(100),
  region: z.string().trim().min(2).max(100),
  suggestedDuration: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(10).max(2000),
  highlights: z.array(z.string().trim().min(1)).default([]),
  itinerary: z
    .array(
      z.object({
        day: z.string().trim().min(1),
        title: z.string().trim().min(1),
        details: z.string().trim().min(1),
      })
    )
    .default([]),
  vehicleOptions: z.array(z.string().trim().min(1)).default([]),
  inclusions: z.array(z.string().trim().min(1)).default([]),
  exclusions: z.array(z.string().trim().min(1)).default([]),
  fareLabel: z.string().trim().min(2).max(60).default("Get a quote"),
  image: imagePathOrUrlSchema,
  ...optionalImageMeta,
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(10),
});

export const serviceSchema = z.object({
  slug: z.string().trim().min(2).max(100),
  title: z.string().trim().min(2).max(120),
  shortDescription: z.string().trim().min(5).max(240),
  description: z.string().trim().min(10).max(2000),
  icon: z.string().trim().min(2).max(40).default("Car"),
  idealVehicles: z.array(z.string().trim().min(1)).default([]),
  highlights: z.array(z.string().trim().min(1)).default([]),
  image: imagePathOrUrlSchema,
  ...optionalImageMeta,
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(10),
});

export const driverSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: indianMobileSchema,
  vehicleSpecialty: z.string().trim().max(100).optional().default(""),
  active: z.boolean().default(true),
  notes: z.string().trim().max(500).optional().default(""),
});

export const testimonialSchema = z.object({
  author: z.string().trim().min(2).max(80),
  badge: z.string().trim().min(2).max(60).default("Google Review"),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  excerpt: z.string().trim().min(10).max(600),
  routeTag: z.string().trim().max(80).optional().default(""),
  published: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(10),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2).max(100),
  caption: z.string().trim().min(2).max(240),
  category: z.enum(["Fleet", "Pilgrimage", "Group Trips", "Coastal & Hills"]),
  image: imagePathOrUrlSchema,
  ...optionalImageMeta,
  alt: z.string().trim().min(2).max(200),
  published: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(10),
});

export const settingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(180),
  contactPerson: z.string().trim().min(2).max(80),
  phone: indianMobileSchema,
  whatsappNumber: indianMobileSchema,
  email: z.string().trim().max(120).optional().default(""),
  address: z.string().trim().min(10).max(300),
  mapLat: z.coerce.number(),
  mapLng: z.coerce.number(),
  googleMapsUrl: z.string().trim().url().max(400),
  announcementBarEnabled: z.boolean().default(true),
  announcementBarText: z.string().trim().max(220),
  heroHeadline: z.string().trim().min(5).max(160),
  heroSubheadline: z.string().trim().min(5).max(320),
  heroImage: imagePathOrUrlSchema,
  heroFocalPoint: z.string().trim().max(40).optional(),
  seoTitle: z.string().trim().min(5).max(140),
  seoDescription: z.string().trim().min(10).max(320),
  socialLinks: z
    .object({
      facebook: z.string().trim().max(300).optional().default(""),
      instagram: z.string().trim().max(300).optional().default(""),
      youtube: z.string().trim().max(300).optional().default(""),
    })
    .default({ facebook: "", instagram: "", youtube: "" }),
});
