import type { Metadata } from "next";
import { Inter, Noto_Sans_Kannada, Plus_Jakarta_Sans } from "next/font/google";
import { AppProviders } from "@/components/providers";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const notoKannada = Noto_Sans_Kannada({
  subsets: ["kannada"],
  weight: ["400", "600", "700"],
  variable: "--font-kannada",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vedhamyatravels.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vedhamya Tours N Travels | Bengaluru & Dasanapura Cab, Innova Crysta & Bus Hire",
    template: "%s | Vedhamya Tours N Travels",
  },
  description:
    "Reliable private cars, Toyota Innova Crysta fleet, Tempo Travellers, and tour packages from Dasanapura & Bengaluru to Coorg, Mysuru, Belur-Halebidu, Tirupati, and Kerala coast.",
  keywords: [
    "Vedhamya Tours N Travels",
    "Dasanapura taxi service",
    "Bengaluru outstation cabs",
    "Nelamangala cab hire",
    "Toyota Innova Crysta rental Bengaluru",
    "Coorg tour package from Bengaluru",
    "Mysuru Belur Halebidu cab",
    "Bengaluru tempo traveller hire",
    "Bengaluru private tour bus",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Vedhamya Tours N Travels",
    images: [
      {
        url: "/media/photos/innova-crysta-fleet-hero.webp",
        width: 1200,
        height: 896,
        alt: "Vedhamya Tours N Travels Toyota Innova Crysta Fleet",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${plusJakarta.variable} ${inter.variable} ${notoKannada.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
