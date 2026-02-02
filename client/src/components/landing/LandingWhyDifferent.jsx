import React from "react";
import TemplatePreview from "./TemplatePreview";

/**
 * Why It's Different section: real template preview (food) + copy.
 */
export default function LandingWhyDifferent({ onCta }) {
  return (
    <section className="landing-section landing-why-different">
      <div className="landing-why-different__container">
        <div className="landing-why-different__copy">
          <h2 className="landing-why-different__title">Why it's different</h2>
          <p className="landing-why-different__body">
            Not a generic template. Your answers shape the structure, copy, and layout. Booking, product, or food — each site type gets the right sections and the right tone.
          </p>
          <p className="landing-why-different__body">
            Edit every word and section in the editor. No lock-in, no surprise fees.
          </p>
          <button type="button" className="landing-why-different__cta" onClick={onCta}>
            Build My Website
          </button>
        </div>
        <div className="landing-why-different__preview">
          <TemplatePreview templateType="food" templateVariant={0} assemblyPhase={4} />
        </div>
      </div>
    </section>
  );
}
