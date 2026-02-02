import express from "express";

const router = express.Router();

/**
 * POST /api/ai/enhance-copy
 */
router.post("/enhance-copy", async (req, res) => {
  try {
    const { rawText, context } = req.body;

    if (!rawText || typeof rawText !== "string") {
      return res.status(400).json({ error: "Missing rawText" });
    }

    // ⚠️ TEMP: Safe mock implementation
    // This lets the full flow work before real AI is wired
    const enhanced = enhanceLocally(rawText, context);

    res.json({ enhanced });
  } catch (err) {
    console.error("AI enhance error:", err);
    res.status(500).json({ error: "AI enhancement failed" });
  }
});

/**
 * Local enhancement logic (MVP-safe)
 * This will later be replaced by OpenAI / Claude / etc.
 */
function enhanceLocally(text, context = {}) {
  const name = context.businessName || "our business";

  return `${capitalize(name)} is dedicated to providing dependable, professional service. ${capitalizeFirst(
    text.trim()
  )}`;
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function capitalizeFirst(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default router;
