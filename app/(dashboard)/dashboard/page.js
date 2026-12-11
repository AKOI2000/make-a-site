import { redirect } from "next/navigation";
import WelcomeSection from "./sections/WelcomeSection/WelcomeSection";
import WebsiteList from "./sections/WebsiteList/WebsiteList";

import { getSession } from "@/app/lib/auth-sessions";
import { getUserWebsites } from "@/lib/data/websites";
import { MAX_WEBSITES_PER_USER } from "@/lib/site";

export default async function DashboardPage() {
  const session = await getSession();
  const id = session?.user?.id;

  if (!id) {
    redirect("/signin");
  }

  // The limit is small, so the overview shows every site.
  const websites = await getUserWebsites(id);

  return (
    <>
      <WelcomeSection
        name={session.user.name}
        websites={websites}
        canCreate={websites.length < MAX_WEBSITES_PER_USER}
      />

      {websites.length > 0 && (
        <h2 className="website-list__heading">Your websites</h2>
      )}
      <WebsiteList websites={websites} />
    </>
  );
}
