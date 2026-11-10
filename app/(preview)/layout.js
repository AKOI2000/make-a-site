import { author, britney } from "@/app/fonts";

export const metadata = {
  title: {
    default: "Preview Your Gift Website",
    template: "%s | Make-A-Site Preview",
  },
  description: "Preview your personal gift website before sharing it.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PreviewLayout({ children }) {
  return (
    <div
      className={`gift-site-font-scope ${britney.variable} ${author.variable}`}
    >
      {children}
    </div>
  );
}
