import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/app/lib/auth-sessions";
import { prisma } from "@/lib/prisma";
import { MAX_WEBSITES_PER_USER } from "@/lib/site";
import CreateWebsiteForm from "./sections/createWebsiteForm/CreateWorkForm";
import "./createpage.scss";

export const metadata = {
  title: "Create a website",
};

export default async function CreateWebsitePage() {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    redirect("/signin");
  }

  const websiteCount = await prisma.giftWebsite.count({
    where: { ownerId: userId },
  });
  const atLimit = websiteCount >= MAX_WEBSITES_PER_USER;

  return (
    <div className="create-page">
      <header className="create-page__header">
        <h1 className="create-page__title">Create a gift website</h1>
        <p className="create-page__description">
          It starts as a private draft. Nobody sees it until you publish.
        </p>
      </header>

      {atLimit ? (
        <div className="create-page__limit" role="status">
          <h2 className="create-page__limit-title">
            You have {MAX_WEBSITES_PER_USER} websites, the most an account can
            hold
          </h2>
          <p className="create-page__limit-text">
            Delete one you no longer need to make room for a new one.
          </p>
          <Link href="/dashboard/sites" className="create-page__limit-link">
            Go to my websites
          </Link>
        </div>
      ) : (
        <CreateWebsiteForm />
      )}
    </div>
  );
}
