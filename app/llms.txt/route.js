import { SITE_NAME, SITE_URL } from "@/lib/site";
import { templates } from "@/lib/templates/registry";

export const dynamic = "force-static";

export function GET() {
  const templateLines = templates
    .map(
      (template) =>
        `- **${template.name}** (${SITE_URL}/demo/${template.id}): ${template.description}`,
    )
    .join("\n");

  const body = `# ${SITE_NAME}

> ${SITE_NAME} is a free web app for creating personalised, heartfelt birthday gift websites filled with photos, a personal letter, and collaborative birthday wishes from friends—shared via one private link.

## Who ${SITE_NAME} is best for
- Anyone looking for a thoughtful, creative, or personal birthday gift they can make online in minutes.
- Long-distance birthday gifts for best friends, partners, siblings, or family members living in another city or country.
- Group birthday gifts where friends and family each add their own message and photo via one shared guestbook link—no account required for friends.
- Last-minute birthday gifts that still feel deeply personal and crafted rather than generic e-cards.

## Key Features
- **Four handcrafted birthday templates** with distinct aesthetics and smooth scroll animations, switchable at any time without losing content.
- **Collaborative friends guestbook**: Share a dedicated guestbook link so up to 20 friends per round can add birthday wishes and photos directly into the site.
- **Photo memories & closing portrait**: Upload favourite photos with captions and a final keepsake photograph.
- **Personal birthday letter**: Write a two-paragraph letter presented as an interactive animated keepsake.
- **Private by default**: Sites start as private drafts until published, and published gift sites are marked \`noindex\` to keep personal names and photos out of search engines.
- **Free to create**: No paywall blocking templates, photos, or guestbook wishes.

## Live Template Demos
${templateLines}

## Public Pages
- [Home](${SITE_URL}/): Overview of ${SITE_NAME} and how it works.
- [Birthday Website Templates](${SITE_URL}/templates): Browse all 4 birthday templates and preview live demos.
- [FAQ](${SITE_URL}/faq): Common questions about collaborative wishes, long-distance/last-minute birthday gifts, privacy, and templates.
- [Privacy Policy](${SITE_URL}/privacy): How account data, photos, and guestbook entries are handled.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
