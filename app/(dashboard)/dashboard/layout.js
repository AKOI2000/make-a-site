import QueryProvider from "@/app/_providers/QueryProvider";
import Sidebar from "./components/Sidebar/Sidebar";
import { getSession } from "@/app/lib/auth-sessions";
import { getUserWebsiteLinks } from "@/lib/data/websites";
import { MAX_WEBSITES_PER_USER } from "@/lib/site";
import "./dashboard.scss";

export const metadata = {
  title: {
    default: "Dashboard",
    template: "%s | Make-A-Site",
  },
  // Private, signed-in pages.
  robots: {
    index: false,
    follow: false,
  },
};

export default async function DashboardLayout({ children }) {
  const session = await getSession();
  const user = session?.user ?? null;
  const websites = user?.id ? await getUserWebsiteLinks(user.id) : [];

  return (
    <QueryProvider>
      <div className="dashboard">
        <Sidebar
          user={user ? { name: user.name, email: user.email, image: user.image } : null}
          websites={websites}
          canCreate={websites.length < MAX_WEBSITES_PER_USER}
        />

        <main className="dashboard__main" id="dashboard-main">
          <div className="dashboard__content">{children}</div>
        </main>
      </div>
    </QueryProvider>
  );
}
