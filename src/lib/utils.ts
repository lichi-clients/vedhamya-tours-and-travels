import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return phone;
}

export function buildTelHref(phone: string): string {
  const digits = phone.replace(/\D/g, "").slice(-10);
  return `tel:+91${digits}`;
}

export function buildWhatsAppHref(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, "").slice(-10);
  const base = `https://wa.me/91${digits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildEnquiryWhatsAppMessage(params: {
  name?: string;
  pickup?: string;
  destination?: string;
  travelDate?: string;
  returnDate?: string;
  passengers?: number | string;
  vehiclePreference?: string;
  tripType?: string;
  referenceCode?: string;
}): string {
  const lines = [
    "Namaste Vedhamya Tours N Travels,",
    params.referenceCode ? `Ref: ${params.referenceCode}` : "",
    "I would like a travel quote:",
    params.name ? `• Name: ${params.name}` : "",
    params.tripType ? `• Trip Type: ${params.tripType}` : "",
    params.pickup ? `• Pickup: ${params.pickup}` : "",
    params.destination ? `• Destination: ${params.destination}` : "",
    params.travelDate ? `• Travel Date: ${params.travelDate}` : "",
    params.returnDate ? `• Return Date: ${params.returnDate}` : "",
    params.passengers ? `• Passengers: ${params.passengers}` : "",
    params.vehiclePreference ? `• Vehicle: ${params.vehiclePreference}` : "",
  ].filter(Boolean);
  return lines.join("\n");
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
