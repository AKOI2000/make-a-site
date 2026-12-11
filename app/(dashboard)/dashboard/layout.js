import Sidebar from "./components/Sidebar/Sidebar";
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

export default function DashboardLayout({ children }) {
  return (
    <div className="dashboard" data-lenis-prevent>
      <Sidebar />

      <main className="dashboard__main">
        <div className="dashboard__content">
          {children}
        </div>
      </main>
    </div>
  );
}
