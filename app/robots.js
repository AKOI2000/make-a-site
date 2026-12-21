import { SITE_URL } from "@/lib/site";

// Served at /robots.txt.
export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Private dashboard and API routes. Gift websites are allowed to be
        // crawled so their noindex tag and link previews can be read.
        disallow: ["/dashboard", "/api/"],
      },
      {
        // Explicitly allow AI search & citation crawlers for GEO discovery.
        userAgent: [
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "Claude-SearchBot",
          "Google-Extended",
        ],
        allow: ["/", "/templates", "/demo/", "/faq", "/llms.txt", "/privacy"],
        disallow: ["/dashboard", "/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
