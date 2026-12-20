import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import {
  getPublishedServices,
  getPublishedTours,
  getPublishedVehicles,
} from "@/lib/data/repository";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://vedhamyatravels.vercel.app";

  const [vehicles, tours, services] = await Promise.all([
    getPublishedVehicles(),
    getPublishedTours(),
    getPublishedServices(),
  ]);

  const staticRoutes = [
    "",
    "/fleet",
    "/tours",
    "/services",
    "/explore",
    "/gallery",
    "/about",
    "/book",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const dynamicRoutes = [
    ...vehicles.map((v) => ({
      url: `${baseUrl}/fleet/${v.slug}`,
      lastModified: new Date(v.updatedAt || Date.now()),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...tours.map((t) => ({
      url: `${baseUrl}/tours/${t.slug}`,
      lastModified: new Date(t.updatedAt || Date.now()),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...services.map((s) => ({
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: new Date(s.updatedAt || Date.now()),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  return [...staticRoutes, ...dynamicRoutes];
}
