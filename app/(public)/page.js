import Header from "./sections/Header/Header";
import Hero from "./sections/Hero/Hero";
import Intro from "./sections/Intro/Intro";
import Features from "./sections/Features/Features";
import HowItWorks from "./sections/HowItWorks/HowItWorks";
import Closing from "./sections/Closing/Closing";
import Footer from "./sections/Footer/Footer";
import "./landing.scss";

export const metadata = {
  title: "Make-A-Site | Create a Personal Gift Website",
  description:
    "Create a beautiful, personalised gift website for someone special. Share photos, heartfelt messages and memories through a gift made with love.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Make-A-Site | Create a Personal Gift Website",
    description:
      "Create a beautiful, personalised gift website for someone special. Share photos, heartfelt messages and memories through a gift made with love.",
    url: "/",
    images: [
      {
        url: "/birthday-classic-preview.png",
        width: 1200,
        height: 630,
        alt: "Make-A-Site preview image",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Make-A-Site | Create a Personal Gift Website",
    description:
      "Create a beautiful, personalised gift website for someone special. Share photos, heartfelt messages and memories through a gift made with love.",
    images: ["/birthday-classic-preview.png"],
  },
};

export default function LandingPage() {
  return (
    <>
      <Header />
      <main className="landing">
        <Hero />
        <Intro />
        <HowItWorks />
        <Closing /> 
        {/*
      */}
      </main>
      <Footer />
    </>
  );
}
