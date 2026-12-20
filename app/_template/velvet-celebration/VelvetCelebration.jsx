import Hero from "./sections/Hero/Hero";
import Intro from "./sections/Intro/Intro";
import PhotoBooth from "./sections/PhotoBooth/PhotoBooth";
import PartyWall from "./sections/PartyWall/PartyWall";
import GreetingCard from "./sections/GreetingCard/GreetingCard";
import RibbonReveal from "./sections/RibbonReveal/RibbonReveal";
import velvetCelebrationSections from "./sections";
import "./velvet-celebration.scss";

const sectionComponents = {
  hero: Hero,
  intro: Intro,
  memories: PhotoBooth,
  wishes: PartyWall,
  envelope: GreetingCard,
  "final-photograph": RibbonReveal,
};

export default function VelvetCelebration({
  content,
  sections = velvetCelebrationSections,
  isPreview = false,
}) {
  const orderedSections = [...sections].sort((a, b) => a.order - b.order);
  const recipientName =
    typeof content?.recipientName === "string" && content.recipientName.trim()
      ? content.recipientName.trim()
      : "";

  return (
    <div className="vc-template">
      {orderedSections.map((section) => {
        if (!section.visible) return null;

        const SectionComponent = sectionComponents[section.id];
        if (!SectionComponent) return null;

        if (section.id === "wishes" && !isPreview) {
          const guestbook = content?.guestbook;
          const hasWishes = Boolean(guestbook?.wishes?.length);
          const guestbookIsOpen = guestbook?.status === "OPEN";
          if (!hasWishes && !guestbookIsOpen) return null;
        }

        const sectionContent =
          section.id === "hero"
            ? { recipientName }
            : section.id === "memories"
              ? { memories: content?.memories }
              : section.id === "wishes"
                ? { guestbook: content?.guestbook, fallbackWishes: content?.wishes }
                : section.id === "envelope"
                  ? { ...content?.envelope, recipientName }
                  : section.id === "final-photograph"
                    ? content?.finalPhotograph
                    : content?.[section.id];

        return (
          <SectionComponent
            key={section.id}
            content={sectionContent}
            isPreview={isPreview}
          />
        );
      })}
    </div>
  );
}
