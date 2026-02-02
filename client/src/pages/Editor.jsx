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

  return (
    <div className="container editor-layout">
      <div className="editor-panel card">
        <h3>Templates</h3>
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
          Save Changes
        </button>

        <a
          className="button secondary"
          style={{ marginTop: 12, display: "inline-block" }}
          href={`http://localhost:3001/api/export/${businessId}`}
        >
          Download Website
        </a>
      </div>

      <div className="preview">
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
  );
}
