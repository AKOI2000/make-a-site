import Link from "next/link";
import "./WelcomeSection.scss";

function getSummary(websites) {
  if (websites.length === 0) {
    return "Make your first gift website, then send the link.";
  }

  const published = websites.filter(
    (website) => website.status === "PUBLISHED",
  ).length;
  const sites = websites.length === 1 ? "1 website" : `${websites.length} websites`;

  return `${sites}, ${published} published`;
}

export default function WelcomeSection({ name, websites = [], canCreate = true }) {
  const firstName = name?.trim().split(/\s+/)[0];

  return (
    <header className="welcome-section">
      <div>
        <h1 className="welcome-section__title">
          {firstName ? `Welcome, ${firstName}` : "Welcome"}
        </h1>
        <p className="welcome-section__summary">{getSummary(websites)}</p>
      </div>

      {/* The sidebar holds this button on large screens. */}
      {canCreate && websites.length > 0 && (
        <Link href="/dashboard/create" className="welcome-section__create">
          New website
        </Link>
      )}
    </header>
  );
}
