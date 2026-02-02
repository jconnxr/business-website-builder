import React from "react";

export default function LandingCta({ onCta }) {
  return (
    <section className="landing-cta">
      <div className="landing-cta__inner">
        <h2 className="landing-cta__headline">Ready to build your site?</h2>
        <p className="landing-cta__sub">
          A few questions. A live preview. Full control. No credit card required.
        </p>
        <button type="button" className="landing-cta__button" onClick={onCta}>
          Build My Website
        </button>
      </div>
    </section>
  );
}
