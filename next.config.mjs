/** @type {import('next').NextConfig} */
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();

const nextConfig = {
  poweredByHeader: false,
  experimental: {
    agentFeedback: true,
    agentUpgrade: false,
  },
  cacheComponents: false,
  partialPrefetching: false,
  reactCompiler: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
    localPatterns: [
      {
        pathname: "/api/public/websites/**/assets/**",
        search: "?sectionId=memories",
      },
      {
        pathname: "/api/public/websites/**/assets/**",
        search: "?sectionId=final-photograph",
      },
      {
        pathname: "/api/websites/**/assets/**",
        search: "?sectionId=memories",
      },
      {
        pathname: "/api/websites/**/assets/**",
        search: "?sectionId=final-photograph",
      },
      {
        pathname: "/**",
        search: "",
      },
    ],
  },
};

export default nextConfig;
