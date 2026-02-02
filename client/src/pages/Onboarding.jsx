import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  updateBusiness,
  saveWebsite,
  generateWebsite,
} from "../api";
import { enhanceValueStatement } from "../utils/valueStatementEnhancer";
import "../styles/onboarding.css";

/* --------------------------------------------------
   HELPERS
-------------------------------------------------- */

function getOrCreateBusinessId() {
  let id = localStorage.getItem("businessId");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("businessId", id);
  }
  return id;
}

/* --------------------------------------------------
   QUESTIONS — Guided, conversational, intent-focused
   Option values used in classification/showIf are stable for logic.
-------------------------------------------------- */

const GOAL_BOOKING = "Let people book appointments with me";
const GOAL_PRODUCT = "Sell products or take orders (including food)";
const GOAL_CONTACT = "Help people find and contact me";
const GOAL_TRUST = "Look professional and build trust";
const NEEDS_APPOINTMENTS = "Yes — appointments are a big part of what I do";

const QUESTIONS = [
  {
    id: "name",
    label: "What’s your business called?",
    type: "text",
    required: true,
  },
  {
    id: "businessType",
    label: "What do you do?",
    type: "select",
    options: [
      "I offer services (consulting, repairs, sessions, etc.)",
      "I sell products",
      "Food & beverage",
      "Mix of services and products",
      "Other or not sure",
    ],
    required: true,
  },
  {
    id: "hasWebsite",
    label: "Do you already have a website?",
    type: "select",
    options: [
      "Yes, but I want to improve it",
      "Yes, and it’s fine for now",
      "No — this will be my first",
      "Not sure",
    ],
    helper: "This helps us tailor your setup.",
  },
  {
    id: "customerContact",
    label: "How do customers usually find or reach you?",
    type: "multi",
    options: [
      "Phone",
      "Text",
      "Walk-ins",
      "Social media",
      "Google or search",
      "Word of mouth",
      "Not sure",
    ],
    helper: "Pick all that apply. We’ll use this to highlight the right ways to connect.",
  },
  {
    id: "websiteGoals",
    label: "What do you want your website to do for you?",
    type: "multi",
    options: [
      GOAL_CONTACT,
      GOAL_BOOKING,
      GOAL_PRODUCT,
      GOAL_TRUST,
      "Not sure yet",
    ],
    required: true,
    helper: "Choose everything that matters — we’ll build around your goals.",
  },
  {
    id: "priority",
    label: "What matters most right now?",
    type: "select",
    options: [
      "Keep it simple",
      "Save time and automate where I can",
      "Grow sales or bookings",
      "Get something live quickly",
      "Not sure",
    ],
    helper: "There’s no wrong answer — we’ll match the setup to you.",
  },
  {
    id: "valueStatement",
    label: "In a sentence or two, what should visitors know about you?",
    type: "textarea",
    helper: "Optional — we’ll suggest something if you’d rather skip.",
  },
  {
    id: "needsScheduling",
    label: "Do your customers need to book specific times?",
    type: "select",
    options: [
      NEEDS_APPOINTMENTS,
      "No — they usually call or walk in",
      "Not sure",
    ],
    showIf: (form) => form.websiteGoals?.includes(GOAL_BOOKING),
    helper: "This helps us recommend the right booking experience.",
  },
  {
    id: "schedulingComplexity",
    label: "How does your scheduling work today?",
    type: "select",
    options: [
      "Simple — one or two offerings, flexible times",
      "Moderate — several services or team members",
      "More advanced — calendars, buffers, or rules",
      "Not sure",
    ],
    showIf: (form) => form.needsScheduling === NEEDS_APPOINTMENTS,
  },
  {
    id: "orderingNeeds",
    label: "How do you want to handle orders?",
    type: "select",
    options: [
      "Ship products",
      "Local pickup only",
      "Food pickup or delivery",
      "Just showcase — no checkout yet",
      "Not sure",
    ],
    showIf: (form) => form.websiteGoals?.includes(GOAL_PRODUCT),
    helper: "You can change this later; we’ll start with what fits now.",
  },
  {
    id: "productVolume",
    label: "Roughly how many products or items do you offer?",
    type: "select",
    options: [
      "Just a few",
      "Dozens",
      "Lots, and they change often",
      "Not sure",
    ],
    showIf: (form) => !!form.orderingNeeds,
  },
  {
    id: "complexityConfirm",
    label: "Which sounds most like you?",
    type: "select",
    options: [
      "Keep it as simple as possible",
      "A bit of setup is fine if it saves time later",
      "I want more power if it helps me grow",
      "Not sure — start simple",
    ],
    helper: "We’ll match your site’s features to this.",
  },
];

/* --------------------------------------------------
   CLASSIFICATION (UNCHANGED)
-------------------------------------------------- */

function determineWebsiteType(form) {
  if (form.websiteGoals?.includes(GOAL_PRODUCT)) {
    return "product";
  }
  if (form.websiteGoals?.includes(GOAL_BOOKING)) {
    return "booking";
  }
  return "visibility";
}

function determineComplexity(form) {
  if (
    form.complexityConfirm === "I want more power if it helps me grow"
  ) {
    return "advanced";
  }
  if (
    form.complexityConfirm === "A bit of setup is fine if it saves time later"
  ) {
    return "standard";
  }
  return "simple";
}

/* --------------------------------------------------
   COMPONENT
-------------------------------------------------- */

export default function Onboarding() {
  const navigate = useNavigate();
  const businessId = getOrCreateBusinessId();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState({});

  const current = QUESTIONS[step];
  const isRecommendationStep = step === QUESTIONS.length;

  const update = (value) => {
    setForm((prev) => ({ ...prev, [current.id]: value }));
  };

  const next = () => {
    let nextStep = step + 1;
    while (
      QUESTIONS[nextStep] &&
      QUESTIONS[nextStep].showIf &&
      !QUESTIONS[nextStep].showIf(form)
    ) {
      nextStep++;
    }
    setStep(nextStep);
  };

  const back = () => setStep((s) => Math.max(0, s - 1));

  /* -------- ENHANCE VALUE STATEMENT (REWRITE, NOT APPEND) -------- */
  const onEnhanceValueStatement = () => {
    const rewritten = enhanceValueStatement(form.valueStatement);
    if (rewritten == null) return;
    setForm((prev) => ({
      ...prev,
      valueStatement: rewritten,
    }));
  };

  const finish = async () => {
    const websiteType = determineWebsiteType(form);
    const complexity = determineComplexity(form);

    await updateBusiness(businessId, {
      name: form.name,
      website_type: websiteType,
      complexity,
      value_statement: form.valueStatement || "",
      onboarding_data: form,
    });

    await generateWebsite(businessId);

    await saveWebsite(businessId, {
      hero: {
        businessName: form.name,
        valueStatement: form.valueStatement || "",
        primaryCta:
          websiteType === "booking"
            ? "Book Appointment"
            : websiteType === "product"
            ? "View Products"
            : "Contact Us",
      },
    });

    navigate("/editor");
  };

  const progressPercent = Math.min(
    ((step + 1) / QUESTIONS.length) * 100,
    100
  );

  return (
    <div className="container center-screen fade">
      {/* HEADER */}
      <div className="onboarding-header">
        <div className="onboarding-header-inner">
          <strong>Business Website Studio</strong>
          <button
            type="button"
            className="return-home"
            onClick={() => navigate("/")}
            aria-label="Back to home"
          >
            ← Home
          </button>
        </div>

        <div className="onboarding-progress-wrap">
          <p className="onboarding-step-label">
            Step {Math.min(step + 1, QUESTIONS.length)} of {QUESTIONS.length}
          </p>
          <div className="onboarding-progress">
            <div
              className="onboarding-progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="onboarding-confidence">
          Preview before publishing • Fully editable • No commitment
        </div>
      </div>

      {/* CARD */}
      <div className="card onboarding-card">
        {!isRecommendationStep ? (
          <div key={step} className="onboarding-step-content">
            <p className="onboarding-section">Quick setup</p>
            <h2 className="onboarding-question">{current.label}</h2>
            {current.helper && (
              <p className="onboarding-helper">{current.helper}</p>
            )}

            {current.type === "text" && (
              <div className="onboarding-input-wrap">
                <input
                  type="text"
                  className="onboarding-input"
                  value={form[current.id] || ""}
                  onChange={(e) => update(e.target.value)}
                  placeholder="Type your answer…"
                  autoFocus
                />
              </div>
            )}

            {current.type === "textarea" && (
              <div className="onboarding-input-wrap">
                <textarea
                  className="onboarding-textarea"
                  rows={4}
                  placeholder={
                    current.id === "valueStatement"
                      ? "e.g. We’re a local bakery that focuses on fresh, simple ingredients and friendly service."
                      : undefined
                  }
                  value={form[current.id] || ""}
                  onChange={(e) => update(e.target.value)}
                  autoFocus
                />
                {current.id === "valueStatement" && (
                  <button
                    type="button"
                    className="onboarding-ai-assist"
                    onClick={onEnhanceValueStatement}
                  >
                    ✨ Enhance with AI
                  </button>
                )}
              </div>
            )}

            {current.type === "select" && (
              <div className="onboarding-options onboarding-options--single">
                {current.options.map((option) => {
                  const isSelected = form[current.id] === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      className={`onboarding-option-card ${isSelected ? "onboarding-option-card--selected" : ""}`}
                      onClick={() => update(option)}
                    >
                      <span className="onboarding-option-card__label">
                        {option}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {current.type === "multi" && (
              <div className="onboarding-options onboarding-options--multi">
                {current.options.map((option) => {
                  const selected = form[current.id] || [];
                  const isSelected = selected.includes(option);
                  return (
                    <button
                      key={option}
                      type="button"
                      className={`onboarding-option-card ${isSelected ? "onboarding-option-card--selected" : ""}`}
                      onClick={() => {
                        const next = isSelected
                          ? selected.filter((x) => x !== option)
                          : [...selected, option];
                        update(next);
                      }}
                    >
                      <span className="onboarding-option-card__indicator" aria-hidden />
                      <span className="onboarding-option-card__label">
                        {option}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="onboarding-actions">
              {step > 0 ? (
                <button
                  type="button"
                  className="button secondary large"
                  onClick={back}
                >
                  Back
                </button>
              ) : (
                <span />
              )}
              <button type="button" className="button large" onClick={next}>
                {step === 0 ? "Continue" : "Next"}
              </button>
            </div>
          </div>
        ) : (
          <div className="onboarding-step-content onboarding-recommendation">
            <p className="onboarding-section">You're all set</p>
            <h2 className="onboarding-question">Here's your recommendation</h2>

            <ul className="onboarding-recommendation-list">
              <li>
                <strong>Website type</strong>
                {determineWebsiteType(form)}
              </li>
              <li>
                <strong>Complexity</strong>
                {determineComplexity(form)}
              </li>
            </ul>

            <p className="onboarding-recommendation-note">
              You can change anything after your site is generated — this is
              just where we start.
            </p>

            <button type="button" className="button large" onClick={finish}>
              Create my website
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
