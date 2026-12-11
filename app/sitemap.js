import { SITE_URL } from "@/lib/site";

// Served at /sitemap.xml. Only Make-A-Site's own public pages are listed;
// gift websites are personal and marked noindex.
export default function sitemap() {
  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/privacy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
