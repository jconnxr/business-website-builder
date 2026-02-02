import React, { useRef, useState, useEffect } from "react";
import TemplatePreview from "./TemplatePreview";

const STEPS = [
  {
    title: "Answer a few simple questions",
    body: "Tell us about your business, your goals, and who you serve. No forms to decode — just clear, guided questions.",
  },
  {
    title: "We structure your content",
    body: "Your answers become a clear structure: hero, about, why choose you, and how it works. Every section has a purpose.",
  },
  {
    title: "Your site takes shape",
    body: "Sections appear in order — services, process, and contact. You see the site assemble in real time.",
  },
  {
    title: "Preview and edit everything",
    body: "Every word and section is editable. Tweak copy, reorder, or add more. You're in control before you publish.",
  },
  {
    title: "Publish when you're ready",
    body: "Download your site or connect your domain. No lock-in, no surprise fees. Your site, your way.",
  },
];

export default function LandingHowItWorks({ scrollY = 0 }) {
  const previewRef = useRef(null);
  const [previewInView, setPreviewInView] = useState(false);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setPreviewInView(entry.isIntersecting));
      },
      { threshold: 0.2, rootMargin: "0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const previewParallaxY = Math.min(scrollY * 0.04, 12);

  return (
    <section className="landing-how">
      <div className="landing-how__container">
        <div className="landing-how__copy">
          <h2 className="landing-how__title">How it works</h2>
          <p className="landing-how__intro">
            Scroll to see your site assemble step by step. This is how every site is built — from your answers to a live preview.
          </p>
          {STEPS.map((step, i) => (
            <div key={i} className="landing-how__step landing-how__step--active">
              <h3 className="landing-how__step-title">{step.title}</h3>
              <p className="landing-how__step-body">{step.body}</p>
            </div>
          ))}
        </div>
        <div className="landing-how__preview-wrap" ref={previewRef}>
          <div
            className={`landing-how__preview-sticky ${previewInView ? "landing-how__preview-sticky--active" : ""}`}
            style={{ transform: `translate3d(0, ${previewParallaxY}px, 0)` }}
          >
            <TemplatePreview templateType="product" templateVariant={0} assemblyPhase={4} />
          </div>
        </div>
      </div>
    </section>
  );
}
