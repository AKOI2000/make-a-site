
"use client";

import { useState } from "react";
import Step from "../Step/Step";
import "./Steps.scss";

const steps = [
  {
    step: "01",
    heading: "Sign in with Google",
    text: "Create your account and get ready to make something meaningful. Your perfect birthday surprise starts here.",
    imgLink:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85",
    label: "GET STARTED",
  },
  {
    step: "02",
    heading: "Create their space",
    text: "Start with a beautifully designed birthday website, ready for you to make your own. Add photographs, write personal messages, share birthday wishes and bring your favourite moments together.",
    imgLink:
      "https://images.unsplash.com/photo-1511988617509-a57c8a288659?auto=format&fit=crop&w=1200&q=85",
    label: "MAKE IT PERSONAL",
  },
  {
    step: "03",
    heading: "Publish",
    text: "Publish your website and share the link. Their birthday surprise is ready to be opened, explored and remembered.",
    imgLink:
      "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=85",
    label: "SHARE THE LOVE",
  },
];

function Steps() {
  const [activeStep, setActiveStep] = useState(null);

  return (
    <div className="steps">
      <div className="steps__grid" aria-label="How it works">
        {steps.map((step) => (
          <Step
            key={step.step}
            {...step}
            isActive={activeStep === step.step}
            onActivate={() => setActiveStep(step.step)}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") {
                setActiveStep(step.step);
              }
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") {
                setActiveStep(null);
              }
            }}
            onFocus={() => setActiveStep(step.step)}
            onBlur={() => setActiveStep(null)}
          />
        ))}
      </div>
    </div>
  );
}

export default Steps;
