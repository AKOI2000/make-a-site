import { SITE_URL } from "@/lib/site";
import { templates } from "@/lib/templates/registry";

// Served at /sitemap.xml. Only Make-A-Site's own public pages and live demos
// are listed; user gift websites are personal and marked noindex.
export default function sitemap() {
  const demoEntries = templates.map((template) => ({
    url: `${SITE_URL}/demo/${template.id}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/templates`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...demoEntries,
    {
      url: `${SITE_URL}/faq`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/privacy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
