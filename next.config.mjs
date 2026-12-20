/** @type {import('next').NextConfig} */
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

initOpenNextCloudflareForDev();

const nextConfig = {
  experimental: {
    agentFeedback: true,
    agentUpgrade: false,
  },
  cacheComponents: false,
  partialPrefetching: false,
  reactCompiler: true,
  images: {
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
