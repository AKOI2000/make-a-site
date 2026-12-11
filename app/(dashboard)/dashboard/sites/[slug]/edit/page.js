import { notFound, redirect } from "next/navigation";
import { getSession } from "@/app/lib/auth-sessions";
import { getUserWebsiteBySlug } from "@/lib/data/websites";
import { getDefaultSections, getTemplateById } from "@/lib/templates/registry";
import EditorShell from "./EditorShell";
import "./edit.scss";

export const metadata = {
  title: "Edit website",
};

export default async function EditWebsitePage({ params }) {
  const session = await getSession();
  const id = session?.user?.id;

  if (!id) {
    redirect("/signin");
  }

  const { slug } = await params;
  const website = await getUserWebsiteBySlug(id, slug);

  if (!website || !getTemplateById(website.templateId)) {
    notFound();
  }

  const sections =
    Array.isArray(website.sections) && website.sections.length > 0
      ? website.sections
      : getDefaultSections(website.templateId);

  return <EditorShell website={website} sections={sections} />;
}
