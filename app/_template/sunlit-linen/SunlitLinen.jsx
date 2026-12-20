import Hero from "./sections/Hero/Hero";
import Intro from "./sections/Intro/Intro";
import Scrapbook from "./sections/Scrapbook/Scrapbook";
import Postcards from "./sections/Postcards/Postcards";
import FoldedLetter from "./sections/FoldedLetter/FoldedLetter";
import FinalDevelop from "./sections/FinalDevelop/FinalDevelop";
import sunlitLinenSections from "./sections";
import "./sunlit-linen.scss";

const sectionComponents = {
  hero: Hero,
  intro: Intro,
  memories: Scrapbook,
  wishes: Postcards,
  envelope: FoldedLetter,
  "final-photograph": FinalDevelop,
};

export default function SunlitLinen({
  content,
  sections = sunlitLinenSections,
  isPreview = false,
}) {
  const orderedSections = [...sections].sort((a, b) => a.order - b.order);
  const recipientName =
    typeof content?.recipientName === "string" && content.recipientName.trim()
      ? content.recipientName.trim()
      : "";

  return (
    <div className="sl-template">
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
              ? { memories: content?.memories, recipientName }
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
