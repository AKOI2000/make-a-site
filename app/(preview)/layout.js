import LenisProvider from "@/app/_context/LenisProvider";
import { templateChromeFontVariables } from "@/app/fonts";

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
    <LenisProvider>
      <div className={`gift-site-font-scope ${templateChromeFontVariables}`}>
        {children}
      </div>
    </LenisProvider>
  );
}
