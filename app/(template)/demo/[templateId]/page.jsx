import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { getTemplateById, templates } from "@/lib/templates/registry";
import { hasTemplateComponent, renderTemplate } from "@/lib/templates/components";
import {
  SITE_NAME,
  buildShareMetadata,
  getTemplateShareImage,
} from "@/lib/site";
import "./demo.scss";

export function generateStaticParams() {
  return templates.map((template) => ({ templateId: template.id }));
}

export async function generateMetadata({ params }) {
  const { templateId } = await params;
  const template = getTemplateById(templateId);

  if (!template) {
    return {
      title: "Demo not found",
      robots: { index: false, follow: false },
    };
  }

  const title = `${template.name} — Live Birthday Website Demo`;
  const description = `Explore a live interactive birthday website made with the ${template.name} template on ${SITE_NAME}. ${template.description}`;
  const path = `/demo/${encodeURIComponent(template.id)}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    robots: { index: true, follow: true },
    ...buildShareMetadata({
      title: `${title} | ${SITE_NAME}`,
      description,
      path,
      image: getTemplateShareImage(
        template,
        `${template.name} birthday website template preview`,
      ),
    }),
  };
}

function buildDemoContent(template) {
  const starterWishes = Array.isArray(template.defaultContent?.wishes)
    ? template.defaultContent.wishes
    : [];

  return {
    ...template.defaultContent,
    recipientName: "Amara",
    envelope: {
      ...template.defaultContent?.envelope,
      greeting: "Dear Amara,",
      signature: "Tomiwa",
    },
    guestbook: {
      id: `demo-gb-${template.id}`,
      slug: `demo-${template.id}`,
      status: "OPEN",
      wishCount: starterWishes.length,
      roundNumber: 1,
      wishes: starterWishes.map((wish, idx) => ({
        id: wish.id ?? `demo-wish-${idx}`,
        guestName:
          wish.name && wish.name !== "Your name here"
            ? wish.name
            : ["Tomiwa", "Chidinma", "David", "Zainab"][idx % 4],
        message: wish.message,
        photoUrl: wish.url || null,
      })),
    },
  };
}

export default async function TemplateDemoPage({ params }) {
  const { templateId } = await params;
  const template = getTemplateById(templateId);

  if (!template || !hasTemplateComponent(template.id)) {
    notFound();
  }

  const content = buildDemoContent(template);

  return (
    <div className="demo-page">
      <div className="demo-bar" role="region" aria-label="Template demo navigation">
        <Link href="/templates" className="demo-bar__back">
          <FiArrowLeft aria-hidden="true" />
          <span>All templates</span>
        </Link>

        <span className="demo-bar__name">{template.name} Demo</span>

        <Link href="/signin" className="demo-bar__cta">
          <span>Use this template</span>
          <FiArrowRight aria-hidden="true" />
        </Link>
      </div>

      <main>
        {await renderTemplate(template.id, {
          content,
          sections: template.defaultSections,
          isPreview: true,
        })}
      </main>
    </div>
  );
}
