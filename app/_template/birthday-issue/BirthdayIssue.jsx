import Hero from "./sections/Hero/Hero";
import Intro from "./sections/Intro/Intro";
import PhotoPlates from "./sections/PhotoPlates/PhotoPlates";
import Contributors from "./sections/Contributors/Contributors";
import EditorsLetter from "./sections/EditorsLetter/EditorsLetter";
import BackCover from "./sections/BackCover/BackCover";
import birthdayIssueSections from "./sections";
import "./birthday-issue.scss";

const sectionComponents = {
  hero: Hero,
  intro: Intro,
  memories: PhotoPlates,
  wishes: Contributors,
  envelope: EditorsLetter,
  "final-photograph": BackCover,
};

export default function BirthdayIssue({
  content,
  sections = birthdayIssueSections,
  isPreview = false,
}) {
  const orderedSections = [...sections].sort((a, b) => a.order - b.order);
  const recipientName =
    typeof content?.recipientName === "string" && content.recipientName.trim()
      ? content.recipientName.trim()
      : "";

  return (
    <div className="bi-template">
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
