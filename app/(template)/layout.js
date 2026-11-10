import { author, britney } from "@/app/fonts";

export const metadata = {
  title: {
    default: "A Little Gift for You",
    template: "%s",
  },
  description: "A personal gift website made with love.",
};

export default function TemplateLayout({ children }) {
  return (
    <div
      className={`gift-site-font-scope ${britney.variable} ${author.variable}`}
    >
      {children}
    </div>
  );
}
