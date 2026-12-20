import type { NextConfig } from "next";

const cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  ...(cloudinaryCloudName
    ? [
        {
          protocol: "https" as const,
          hostname: "res.cloudinary.com",
          pathname: `/${cloudinaryCloudName}/**`,
        },
      ]
    : [
        {
          protocol: "https" as const,
          hostname: "res.cloudinary.com",
        },
      ]),
  {
    protocol: "https",
    hostname: "**",
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
