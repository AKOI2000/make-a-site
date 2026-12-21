import { signIn } from "@/auth";
import Image from "next/image";
import Link from "next/link";
import SignInButton from "./SignInButton";
import "./signin.scss";

export const metadata = {
  title: "Sign In",
  description: "Sign in to create and manage your personal gift websites.",
  robots: {
    index: false,
    follow: true,
  },
};

// Auth.js sends people back here with ?error=<code> when sign-in fails
// or is cancelled (see pages.error in auth.js).
export default async function SignInPage({ searchParams }) {
  const { error } = await searchParams;

  return (
    <main className="signin">
      <section className="signin__content">
        <Link href="/" className="signin__brand">
          Make-A-Site<span>.</span>
        </Link>

        <div className="signin__body">
          <span className="signin__free">Free to make</span>

          <h1>Make something they’ll never forget.</h1>

          <p className="signin__description">
            Make a birthday website with your photos, a letter and wishes from
            friends.
          </p>

          {error ? (
            <p className="signin__error" role="alert">
              Sign-in didn’t finish. Try again.
            </p>
          ) : null}

          <form
            className="signin__form"
            action={async () => {
              "use server";

              await signIn("google", {
                redirectTo: "/dashboard",
              });
            }}
          >
            <SignInButton />
          </form>

          <p className="signin__note">
            By continuing, you agree to our{" "}
            <Link href="/privacy">Privacy Policy</Link>.
          </p>
        </div>

        <footer className="signin__footer">
          Made for the people who matter.
        </footer>
      </section>

      <aside className="signin__visual">
        <div className="signin__bar">
          <Link href="/">
            Make-A-Site<span>.</span>
          </Link>
        </div>

        <div className="signin__art">
          <Image
            src="/how-it-works/guestbook.webp"
            alt="The guestbook where friends write a birthday wish"
            width={880}
            height={760}
            sizes="(max-width: 900px) 100vw, 47vw"
            priority
            fetchPriority="high"
          />
        </div>

        <div className="signin__visual-content">
          <p>
            Some feelings deserve
            <br />
            more than a message.
          </p>
          <span className="signin__visual-caption">
            Friends can add their wishes too.
          </span>
        </div>
      </aside>
    </main>
  );
}
