const express = require("express");
const router = express.Router();
const axios = require("axios");
const Submission = require("../models/Submission");

const GEMINI_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

router.post("/analyze", async (req, res) => {
  try {
    console.log("LLM DEBUG: /analyze called");
    console.log("LLM DEBUG: request body keys:", Object.keys(req.body || {}));
    const { submissionId, code, language, judgeResult } = req.body || {};

    if (!code || !language) {
      console.warn("LLM DEBUG: missing code or language");
      return res.status(400).json({ error: "code and language required" });
    }

    if (!GEMINI_KEY) {
      console.error("LLM DEBUG: GEMINI_API_KEY missing in env");
      return res.status(500).json({ error: "GEMINI_API_KEY missing in server .env" });
    }

    const promptText = `You are a programming assistant. MUST respond ONLY with valid JSON (no code fences, no commentary).
The JSON must have exactly these keys: explanation (string), fixedCode (string, the full corrected source), testCase (object with 'input' and 'expectedOutput').

Language: ${language}

Code:
${code}

Judge0 Result:
${JSON.stringify(judgeResult || {}, null, 2)}

Return JSON only. Example response shape:
{
  "explanation": "short explanation of what was wrong",
  "fixedCode": "/* full corrected source code here */",
  "testCase": { "input": "input string or value", "expectedOutput": "expected output" }
}

Now perform these tasks:
1) Explain what went wrong (if any).
2) Provide the full corrected code in fixedCode.
3) Provide one small test case in testCase object.
`;

    const payload = {
      contents: [
        {
          parts: [
            {
              text: promptText
            }
          ]
        }
      ]
    };

    const headers = {
      "Content-Type": "application/json",
      "x-goog-api-key": GEMINI_KEY
    };

    let geminiRes;
    try {
      console.log("LLM DEBUG: sending request to Gemini endpoint");
      geminiRes = await axios.post(GEMINI_ENDPOINT, payload, { headers, timeout: 120000 });
    } catch (err) {
      console.error("LLM DEBUG: Gemini request failed:", err.response?.data || err.message || err);
      return res.status(502).json({ error: "Gemini request failed", detail: err.response?.data || err.message || String(err) });
    }

    const fullResp = geminiRes.data;
    try {
      console.log("LLM DEBUG: Gemini full response (trimmed):", JSON.stringify(fullResp).slice(0, 3000));
    } catch (e) {
      // ignore stringify errors
    }

    const raw =
      geminiRes.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      geminiRes.data?.candidates?.[0]?.content?.[0]?.text ||
      (typeof geminiRes.data === "string" ? geminiRes.data : JSON.stringify(geminiRes.data || ""));

    console.log("LLM RAW RESPONSE:", raw ? (raw.length > 1200 ? raw.slice(0, 1200) + " ...[truncated]" : raw) : "<empty>");

    let parsed = { explanation: "", fixedCode: "", testCase: {} };

    try {
      // CLEAN: remove markdown code fences like ```json or ```
      const cleaned = String(raw).replace(/```json|```/g, "");

      // extract JSON block
      const match = cleaned.match(/\{[\s\S]*\}/);
      const jsonText = match ? match[0] : cleaned;

      parsed = JSON.parse(jsonText);

      parsed.explanation = parsed.explanation ? String(parsed.explanation) : "";
      parsed.fixedCode = parsed.fixedCode ? String(parsed.fixedCode) : "";
      parsed.testCase = parsed.testCase && typeof parsed.testCase === "object" ? parsed.testCase : {};

      console.log("LLM DEBUG: parsed JSON keys:", Object.keys(parsed));
    } catch (err) {
      console.warn("LLM DEBUG: Failed to parse JSON from Gemini response:", err.message || err);
      parsed.explanation = String(raw || JSON.stringify(fullResp || ""));
      parsed.fixedCode = parsed.fixedCode || "";
      parsed.testCase = parsed.testCase || {};
    }

    if (submissionId) {
      try {
        const sub = await Submission.findById(submissionId);
        if (sub) {
          sub.llm = parsed;
          await sub.save();
          console.log("LLM DEBUG: saved LLM result to submission:", submissionId);
        } else {
          console.log("LLM DEBUG: submission not found:", submissionId);
        }
      } catch (dbErr) {
        console.warn("LLM DEBUG: Failed to save to DB:", dbErr.message || dbErr);
      }
    }

    return res.json({
      ok: true,
      explanation: parsed.explanation || "",
      fixedCode: parsed.fixedCode || "",
      testCase: parsed.testCase || {},
      raw
    });
  } catch (err) {
    console.error("LLM DEBUG: unexpected error:", err.response?.data || err.message || err);
    return res.status(500).json({ error: "LLM analyze failed", detail: err.message || String(err) });
  }
});

module.exports = router;
