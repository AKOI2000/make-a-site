import Step from "../Step/Step";
import "./Steps.scss";

// All three steps are visible at once, each with a real screenshot of
// that step, so visitors can read the whole process in one glance.
const steps = [
  {
    step: "01",
    heading: "Add your photos and a letter",
    text: "Choose your photos, add captions and write a letter in your own words. You see it come together as you type.",
    img: "/how-it-works/editor.webp",
    alt: "The Make-A-Site editor with photo upload and letter fields",
  },
  {
    step: "02",
    heading: "Friends write their wishes",
    text: "Share the guestbook link. Friends add a wish and a photo, and it appears on the site.",
    img: "/how-it-works/guestbook.webp",
    alt: "The guestbook form: Write Amara a birthday wish",
  },
  {
    step: "03",
    heading: "Send them one link",
    text: "Publish when you're ready and send them the link. It opens on any phone, no app needed.",
    img: "/how-it-works/site.webp",
    alt: "The finished birthday website opening with a neon Happy Birthday sign",
  },
];

function Steps() {
  return (
    <ol className="steps__grid" aria-label="How it works">
      {steps.map((step) => (
        <Step key={step.step} {...step} />
      ))}
    </ol>
  );
}

export default Steps;
