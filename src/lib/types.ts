export type VehicleCategory =
  | "SUV / MUV"
  | "Sedan"
  | "Tempo Traveller"
  | "Bus";

export type TripType =
  | "Outstation Round Trip"
  | "One-Way Drop"
  | "Local Bengaluru Package"
  | "Airport / Railway Transfer"
  | "Tour Package"
  | "Wedding / Event";

export type EnquiryStatus =
  | "New"
  | "Contacted"
  | "Quoted"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export interface SiteSettings {
  id: string;
  businessName: string;
  tagline: string;
  contactPerson: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  mapLat: number;
  mapLng: number;
  googleMapsUrl: string;
  announcementBarEnabled: boolean;
  announcementBarText: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroImage: string;
  heroFocalPoint?: string;
  seoTitle: string;
  seoDescription: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
  };
  updatedAt: string;
}

export type ImageFitMode = "cover" | "contain";
export type ImageSourceKind = "real" | "generated";

export interface Vehicle {
  id: string;
  slug: string;
  name: string;
  category: VehicleCategory;
  tagline: string;
  description: string;
  seats?: number | null;
  seatsLabel?: string;
  acType: string;
  luggageNote?: string;
  image: string;
  images?: string[];
  focalPoint?: string;
  imageFit?: ImageFitMode;
  source?: ImageSourceKind;
  features: string[];
  idealFor: string[];
  fareLabel: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ItineraryDay {
  day: string;
  title: string;
  details: string;
}

export interface Tour {
  id: string;
  slug: string;
  title: string;
  destination: string;
  region: string;
  suggestedDuration: string;
  summary: string;
  highlights: string[];
  itinerary: ItineraryDay[];
  vehicleOptions: string[];
  inclusions: string[];
  exclusions: string[];
  fareLabel: string;
  image: string;
  focalPoint?: string;
  imageFit?: ImageFitMode;
  source?: ImageSourceKind;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  icon: string;
  idealVehicles: string[];
  highlights: string[];
  image: string;
  focalPoint?: string;
  imageFit?: ImageFitMode;
  source?: ImageSourceKind;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: string;
  referenceCode: string;
  customerId?: string;
  name: string;
  mobile: string;
  pickup: string;
  destination: string;
  travelDate: string;
  returnDate?: string;
  passengers: number;
  vehiclePreference: string;
  tripType: TripType;
  message?: string;
  status: EnquiryStatus;
  quotedAmount?: string;
  assignedVehicleId?: string;
  assignedVehicleName?: string;
  assignedDriverId?: string;
  assignedDriverName?: string;
  assignedDriverPhone?: string;
  notes?: string;
  source?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  lastPickup: string;
  lastDestination: string;
  enquiryCount: number;
  lastEnquiryAt: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicleSpecialty?: string;
  active: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  id: string;
  author: string;
  badge: string;
  rating: number;
  excerpt: string;
  routeTag?: string;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type GalleryCategory =
  | "Fleet"
  | "Pilgrimage"
  | "Group Trips"
  | "Coastal & Hills";

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  image: string;
  focalPoint?: string;
  imageFit?: ImageFitMode;
  source?: ImageSourceKind;
  alt: string;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
