import React, { useEffect, useState } from "react";
import { fetchWebsite, saveWebsite } from "../api";

import BookingTemplateOne from "../templates/booking/BookingTemplateOne";
import BookingTemplateTwo from "../templates/booking/BookingTemplateTwo";
import BookingTemplateThree from "../templates/booking/BookingTemplateThree";

import ProductTemplateOne from "../templates/product/ProductTemplateOne";
import ProductTemplateTwo from "../templates/product/ProductTemplateTwo";
import ProductTemplateThree from "../templates/product/ProductTemplateThree";

import FoodTemplateOne from "../templates/food/FoodTemplateOne";
import FoodTemplateTwo from "../templates/food/FoodTemplateTwo";
import FoodTemplateThree from "../templates/food/FoodTemplateThree";

import { Link } from "react-router-dom";
import PreviewRouter from "../preview/PreviewRouter";

import TEMPLATE_DEFAULTS from "../utils/templateDefaults";
import EditorContentPanel from "./EditorContentPanel";
import jjLockup from "../assets/logos/jj-lockup.png";

/* --------------------------------------------------
   CONTENT NORMALIZER
-------------------------------------------------- */

function normalizeContent(raw = {}) {
  return {
    ...TEMPLATE_DEFAULTS,
    ...raw,
    brand: { ...TEMPLATE_DEFAULTS.brand, ...(raw.brand || {}) },
    hero: { ...TEMPLATE_DEFAULTS.hero, ...(raw.hero || {}) },
    about: { ...TEMPLATE_DEFAULTS.about, ...(raw.about || {}) },
    whyUs: { ...TEMPLATE_DEFAULTS.whyUs, ...(raw.whyUs || {}) },

    services: Array.isArray(raw.services)
      ? raw.services
      : TEMPLATE_DEFAULTS.services,

    products: Array.isArray(raw.products)
      ? raw.products
      : TEMPLATE_DEFAULTS.products,

    process: Array.isArray(raw.process)
      ? raw.process
      : TEMPLATE_DEFAULTS.process,

    footer: { ...TEMPLATE_DEFAULTS.footer, ...(raw.footer || {}) },
  };
}

/* --------------------------------------------------
   TEMPLATE REGISTRY
-------------------------------------------------- */

const TEMPLATE_MAP = {
  booking: [
    { id: "b1", name: "Hero Focused", component: BookingTemplateOne },
    { id: "b2", name: "Services First", component: BookingTemplateTwo },
    { id: "b3", name: "Process Driven", component: BookingTemplateThree },
  ],
  product: [
    { id: "p1", name: "Featured Products", component: ProductTemplateOne },
    { id: "p2", name: "Catalog Focused", component: ProductTemplateTwo },
    { id: "p3", name: "Brand Story", component: ProductTemplateThree },
  ],
  food: [
    { id: "f1", name: "Order First", component: FoodTemplateOne },
    { id: "f2", name: "Menu Focused", component: FoodTemplateTwo },
    { id: "f3", name: "Local Favorite", component: FoodTemplateThree },
  ],
};

/* --------------------------------------------------
   SYSTEM EXPLANATION (clarity-based, not sales)
-------------------------------------------------- */
function getSystemExplanation(websiteType, complexity) {
  const typeLabels = {
    booking: "presence and lead flow",
    product: "presence and transactions",
    food: "presence and orders",
  };
  const complexityLabels = {
    simple: "foundational",
    standard: "growth-oriented",
    advanced: "operational",
  };
  const typeLabel = typeLabels[websiteType] || "presence and clarity";
  const levelLabel = complexityLabels[complexity] || "foundational";

  return {
    overview: `This structure is designed for businesses that need ${typeLabel}, without unnecessary complexity.`,
    whyFits: `Based on your responses around goals, customer interaction, and scale, this ${levelLabel} level gives you clarity without overbuilding.`,
    supports: [
      "Clear communication of what you do",
      "Focused customer actions",
      "A foundation that can extend later",
    ],
    deferred: [
      "Advanced automation",
      "High-volume workflows",
      "Complex integrations",
    ],
  };
}

/* --------------------------------------------------
   AIRTABLE INTAKE (canonical form — all CTAs route here with context)
-------------------------------------------------- */
const AIRTABLE_INTAKE_BASE =
  "https://airtable.com/appDzmEE6zoorpEOj/shrRDldH0ulD4V9Jy";

function airtableIntakeUrl(pathway) {
  const params = new URLSearchParams({
    prefill_Source: "Website Builder",
    prefill_Pathway: pathway,
    prefill_Status: "New",
  });
  return `${AIRTABLE_INTAKE_BASE}?${params.toString()}`;
}

/* --------------------------------------------------
   HANDOFF COPY — exactly 3 pathways by intent (no sales)
   Optional system nuance: foundational / growth / operational
-------------------------------------------------- */
function getHandoffCopy(websiteType, complexity) {
  const level = complexity === "advanced" ? "operational" : complexity === "standard" ? "growth" : "foundational";

  const pathway1Descriptions = {
    foundational: "This is for asking questions, clarifying assumptions, and making sure the system fits your situation. Confirm the basics with a second set of eyes — no commitment, just a conversation.",
    growth: "This is for asking questions, clarifying assumptions, and making sure the system fits your situation. Validate how it fits your process — no commitment, just a conversation.",
    operational: "This is for asking questions, clarifying assumptions, and making sure the system fits your situation. Align on how it fits your operations — no commitment, just a conversation.",
  };
  const pathway2Descriptions = {
    foundational: "This is for reviewing the foundation together, translating it into a real implementation plan, and determining what support makes sense. Clear next steps, no pressure.",
    growth: "This is for reviewing the foundation together, translating it into a real implementation plan, and determining what support makes sense. Get lead flow and structure in place — clear next steps, no pressure.",
    operational: "This is for reviewing the foundation together, translating it into a real implementation plan, and determining what support makes sense. Get reliability and scale in place — clear next steps, no pressure.",
  };
  const pathway3Descriptions = {
    foundational: "Save this, review it internally, or revisit later as your business grows or priorities change. No contact required — your timing is yours.",
    growth: "Save this, review it internally, or revisit later when you’re ready to extend. No contact required — your timing is yours.",
    operational: "Save this, review it internally, or revisit later as needs evolve. No contact required — your timing is yours.",
  };

  return {
    pathways: [
      {
        title: "Have Questions? Talk It Through",
        description: pathway1Descriptions[level] || pathway1Descriptions.foundational,
        action: "Start a conversation",
        href: airtableIntakeUrl("Questions"),
      },
      {
        title: "Ready to Move Forward? Book a Working Session",
        description: pathway2Descriptions[level] || pathway2Descriptions.foundational,
        action: "Book a working session",
        href: airtableIntakeUrl("Ready to Move Forward"),
      },
      {
        title: "Use This as a Reference",
        description: pathway3Descriptions[level] || pathway3Descriptions.foundational,
        action: "Record this choice",
        href: airtableIntakeUrl("Use as Reference"),
      },
    ],
  };
}

/* --------------------------------------------------
   COMPONENT
-------------------------------------------------- */

export default function Editor() {
  const businessId = localStorage.getItem("businessId");

  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState(TEMPLATE_DEFAULTS);
  const [websiteType, setWebsiteType] = useState("booking");
  const [complexity, setComplexity] = useState("simple");
  const [activeTemplate, setActiveTemplate] = useState(0);

  useEffect(() => {
    const load = async () => {
      const data = await fetchWebsite(businessId);
      const hero = data.website?.content?.hero || {};

      setWebsiteType(data.business?.website_type || "booking");
      setComplexity(data.business?.complexity || "simple");

      setContent(
        normalizeContent({
          ...data.website?.content,
          brand: { name: hero.businessName || "" },
          hero: {
            headline: hero.businessName || "",
            subtext: hero.valueStatement || "",
            cta: hero.primaryCta || "View Menu",
          },
        })
      );
      setLoading(false);
    };

    load();
  }, [businessId]);

  const save = async () => {
    await saveWebsite(businessId, content);
  };

  if (loading) return <div className="container">Loading…</div>;

  const templates = TEMPLATE_MAP[websiteType] || TEMPLATE_MAP.booking;
  const ActiveTemplate =
    templates[activeTemplate]?.component || templates[0].component;
  const systemCopy = getSystemExplanation(websiteType, complexity);
  const handoffCopy = getHandoffCopy(websiteType, complexity);

  return (
    <div className="container editor-page">
      <div className="editor-layout">
        <div className="editor-panel card">
          {/* ----- EDITOR ENTRY FRAMING ----- */}
          <header className="editor-framing-header">
            <h2 className="editor-framing-title">Review Your Website Foundation</h2>
            <p className="editor-framing-text">
              This page shows a representation of the system your business needs right now,
              based on the clarity process you just completed.
            </p>
          </header>

          {/* ----- SYSTEM LEVEL EXPLANATION ----- */}
          <section className="editor-system-panel" aria-label="System overview">
            <h3 className="editor-system-panel-title">System Overview</h3>
            <p className="editor-system-panel-p">{systemCopy.overview}</p>
            <p className="editor-system-panel-p"><strong>Why this fits.</strong> {systemCopy.whyFits}</p>
            <p className="editor-system-panel-p"><strong>What this supports.</strong></p>
            <ul className="editor-system-list">
              {systemCopy.supports.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
            <p className="editor-system-panel-p"><strong>What’s intentionally deferred.</strong></p>
            <ul className="editor-system-list editor-system-list-muted">
              {systemCopy.deferred.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>

          <hr />

          <h3>Structure options</h3>
          <p className="editor-caption">Choose how the foundation is represented.</p>
          {templates.map((t, i) => (
            <button
              key={t.id}
              className="button secondary"
              onClick={() => setActiveTemplate(i)}
            >
              {t.name}
            </button>
          ))}

          <hr />

          <EditorContentPanel content={content} setContent={setContent} />

          <hr />

          <button type="button" className="button" onClick={save}>
            Save refinements
          </button>

          <a
            className="button secondary"
            style={{ marginTop: 12, display: "inline-block" }}
            href={`http://localhost:3001/api/export/${businessId}`}
          >
            Export structure
          </a>

          {/* ----- EDITOR EXIT (calm transition, no selling) ----- */}
          <section className="editor-exit-inline" aria-label="Using this foundation">
            <h3 className="editor-exit-inline-title">Using This Foundation</h3>
            <p className="editor-exit-inline-text">
              This structure can be implemented independently, reviewed and implemented with support,
              or extended into deeper systems later. This is a starting point — it can evolve as your needs grow.
            </p>
          </section>
        </div>

        <div className="preview">
          <p className="editor-preview-caption">
            This is how the system appears when applied — a representation of your foundation, not a final product.
          </p>
          <header className="site-header">
            <strong>{content.brand.name}</strong>
            <nav>
              <Link to="/">Home</Link>
              <Link to="/about">About</Link>
              <Link to="/services">Services</Link>
              <Link to="/contact">Contact</Link>
            </nav>
          </header>

          <PreviewRouter
            Template={ActiveTemplate}
            content={content}
            complexity={complexity}
          />

          <footer className="site-footer">
            © {new Date().getFullYear()} {content.brand.name}
          </footer>
        </div>
      </div>

      {/* Handoff: below editor and preview, separate section — "after the review" */}
      <section className="editor-handoff" aria-label="What comes next">
        <p className="editor-handoff-grounding">
          You’ve just reviewed a structured foundation for your business —
          designed to match your current level of complexity.
        </p>

        <h3 className="editor-handoff-heading">What this means in practice</h3>
        <p className="editor-handoff-text">
          Implementing this foundation involves translating the structure into a live system:
          making sure the website supports your real workflows, that tools and messaging align with your processes,
          and that you’re neither overbuilding nor underbuilding for where you are now.
        </p>

        <h3 className="editor-handoff-heading">J&J Systems Group</h3>
        <p className="editor-handoff-text">
          J&J is a systems-focused partner that helps implement, manage, and evolve foundations like this.
          For businesses that want support, they work alongside teams to bring structure into practice.
          Some teams choose to review a foundation together before implementing; others have it built and managed over time.
          They’re experienced with both early-stage and more complex businesses.
        </p>

        <h3 className="editor-handoff-heading">What Would You Like to Do Next?</h3>
        <p className="editor-handoff-intro">
          Choose what fits your situation.
        </p>

        <div className="editor-handoff-pathways">
          {handoffCopy.pathways.map((pathway, i) => (
            <div
              key={i}
              className="editor-handoff-pathway"
              aria-label={pathway.title}
            >
              <h4 className="editor-handoff-pathway-title">{pathway.title}</h4>
              <p className="editor-handoff-pathway-text">
                {pathway.description}
              </p>
              {pathway.action && pathway.href ? (
                <a
                  className="editor-handoff-pathway-link"
                  href={pathway.href}
                >
                  {pathway.action}
                </a>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <footer className="editor-page-footer">
        <img src={jjLockup} alt="J&J Systems Group" className="editor-page-footer-logo" />
        <div className="editor-page-footer-contact">
          <a href="tel:+15551234567">(555) 123-4567</a>
          <a href="mailto:hello@jjsystemsgroup.com">hello@jjsystemsgroup.com</a>
          <a href="https://www.jjsystemsgroup.com" target="_blank" rel="noopener noreferrer">www.jjsystemsgroup.com</a>
        </div>
      </footer>
    </div>
  );
}
