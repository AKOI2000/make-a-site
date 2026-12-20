import Link from "next/link";
import { anton, spaceMono } from "@/app/fonts";
import { SITE_NAME } from "@/lib/site";
import "./not-found.scss";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className={`not-found ${anton.variable} ${spaceMono.variable}`}>
      <div className="not-found__top">
        <Link href="/" className="not-found__brand">
          {SITE_NAME}
        </Link>
        <span className="not-found__code">ERROR / 404</span>
      </div>

      <div className="not-found__center">
        <p className="not-found__num" aria-hidden="true">
          404
        </p>

        <div className="not-found__copy">
          <h1 className="not-found__title">This page isn&apos;t here.</h1>
          <p className="not-found__lead">
            The link may have a typo, moved to a new address, or no longer
            exists.
          </p>

          <div className="not-found__actions">
            <Link href="/" className="not-found__btn not-found__btn--primary">
              Back to home
            </Link>
            <Link
              href="/dashboard/create"
              className="not-found__btn not-found__btn--ghost"
            >
              Create a gift
            </Link>
          </div>
        </div>
      </div>

      <div className="not-found__foot" aria-hidden="true">
        <span>MAKE-A-SITE</span>
        <span>PERSONAL GIFT WEBSITES</span>
      </div>
    </main>
  );
}
