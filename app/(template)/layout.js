import LenisProvider from "@/app/_context/LenisProvider";
import { templateChromeFontVariables } from "@/app/fonts";

export const metadata = {
  title: {
    default: "A Little Gift for You",
    template: "%s",
  },
  description: "A personal gift website made with love.",
};

export default function TemplateLayout({ children }) {
  return (
    <LenisProvider>
      <div className={`gift-site-font-scope ${templateChromeFontVariables}`}>
        {children}
      </div>
    </LenisProvider>
  );
}
