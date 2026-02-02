import React from "react";
import { useNavigate } from "react-router-dom";
import AnimatedBackground from "../components/landing/AnimatedBackground";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        position: "relative",
        overflow: "hidden",
        background: `
          radial-gradient(
            800px 400px at 50% -10%,
            rgba(99,102,241,0.18),
            transparent 60%
          ),
          linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)
        `,
      }}
    >
      <AnimatedBackground />

      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
        }}
      >
        <div
          style={{
            maxWidth: 960,
            width: "100%",
            background: "#ffffff",
            borderRadius: 16,
            padding: "56px 48px",
            boxShadow: "0 20px 40px rgba(0,0,0,0.08)",
            textAlign: "center",
          }}
        >
          {/* Eyebrow */}
          <div
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "#6366f1",
              marginBottom: 16,
              letterSpacing: 0.4,
              textTransform: "uppercase",
            }}
          >
            Small Business Website Builder
          </div>

          {/* Headline */}
          <h1
            style={{
              fontSize: 44,
              fontWeight: 800,
              lineHeight: 1.1,
              color: "#0f172a",
              marginBottom: 20,
            }}
          >
            Build a complete small business website
            <br />
            in minutes.
          </h1>

          {/* Subheadline */}
          <p
            style={{
              fontSize: 18,
              color: "#475569",
              maxWidth: 720,
              margin: "0 auto 36px",
              lineHeight: 1.6,
            }}
          >
            Answer a few guided questions and instantly generate a
            professional website tailored to your business — ready
            to customize, publish, and grow with you.
          </p>

          {/* CTA */}
          <button
            onClick={() => navigate("/onboarding")}
            style={{
              background: "#6366f1",
              color: "#ffffff",
              border: "none",
              borderRadius: 10,
              padding: "14px 28px",
              fontSize: 16,
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 10px 20px rgba(99,102,241,0.35)",
            }}
          >
            Build My Website
          </button>

          {/* Trust strip */}
          <div
            style={{
              marginTop: 40,
              fontSize: 14,
              color: "#64748b",
            }}
          >
            <p style={{ marginBottom: 12 }}>
              Trusted by small businesses
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 16,
                flexWrap: "wrap",
              }}
            >
              {[
                "Local Services",
                "Retail",
                "Food & Beverage",
                "Professional Services",
              ].map((label) => (
                <span
                  key={label}
                  style={{
                    background: "rgba(0,0,0,0.04)",
                    padding: "6px 14px",
                    borderRadius: 999,
                    fontSize: 13,
                  }}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
