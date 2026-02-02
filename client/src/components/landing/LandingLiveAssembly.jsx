import React from "react";
import TemplatePreview from "./TemplatePreview";

/**
 * Live Assembly section: real template preview that assembles as user watches.
 * Copy explains; preview reacts to assemblyPhase (0→4).
 */
export default function LandingLiveAssembly({ assemblyPhase = 0, onCta }) {
  return (
    <section className="landing-section landing-live-assembly">
      <div className="landing-live-assembly__container">
        <div className="landing-live-assembly__copy">
          <h2 className="landing-live-assembly__title">Watch your site come together</h2>
          <p className="landing-live-assembly__body">
            Answer a few questions. Pick a layout. Your website assembles section by section — header, hero, why you, how it works, services, and footer. No code, no blank pages.
          </p>
          <button type="button" className="landing-live-assembly__cta" onClick={onCta}>
            Build My Website
          </button>
        </div>
        <div className="landing-live-assembly__preview-wrap">
          <TemplatePreview
            templateType="booking"
            templateVariant={0}
            assemblyPhase={assemblyPhase}
          />
        </div>
      </div>
    </section>
  );
}
