import "./landing.scss";
import Header from "./sections/Header/Header";
import Hero from "./sections/Hero/Hero";
import Intro from "./sections/Intro/Intro";
import Features from "./sections/Features/Features";
import HowItWorks from "./sections/HowItWorks/HowItWorks";
import Closing from "./sections/Closing/Closing";
import Footer from "./sections/Footer/Footer";

export default function LandingPage() {
  return (
    <main className="landing">
      <Header />
      <Hero />
      <Intro />
      <Features />
      <HowItWorks />
      <Closing />
      <Footer />
    </main>
  );
}