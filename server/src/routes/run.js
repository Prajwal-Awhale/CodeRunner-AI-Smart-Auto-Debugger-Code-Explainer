// server/src/routes/run.js
const express = require('express');
const router = express.Router();
const Submission = require('../models/Submission');
const { submitToJudge0, getSubmissionResult } = require('../utils/judge0');

const POLL_INTERVAL_MS = 1000;   // 1 sec
const POLL_TIMEOUT_MS = 20000;   // 20 sec max

// POST /api/run/submit
// body: { code, language, stdin }
router.post('/submit', async (req, res) => {
  try {
    const { code, language, stdin } = req.body;

    if (!code || !language) {
      return res.status(400).json({ error: "code and language required" });
    }

    // create submission entry
    const sub = new Submission({ code, language, stdin });
    await sub.save();

    // send code to Judge0
    const jres = await submitToJudge0(code, language, stdin);
    const token = jres.token || jres.id; // Judge0 returns token

    sub.judge0TokenId = token;
    await sub.save();

    // Poll Judge0
    const startTime = Date.now();

    const poll = async () => {
      const result = await getSubmissionResult(token);

      // Status >= 3 means finished (Success / Error / etc)
      if (result?.status?.id >= 3) {
        sub.result = result;
        await sub.save();
        return res.json({ submissionId: sub._id, token, result });
      }

      // Timeout
      if (Date.now() - startTime > POLL_TIMEOUT_MS) {
        return res.status(202).json({
          submissionId: sub._id,
          token,
          message: "Still processing, check result later."
        });
      }

      setTimeout(poll, POLL_INTERVAL_MS);
    };

    poll();

  } catch (err) {
    console.error("Run error:", err);
    return res.status(500).json({ error: err.message || "server error" });
  }
});

// GET /api/run/result/:token
router.get('/result/:token', async (req, res) => {
  try {
    const token = req.params.token;
    const result = await getSubmissionResult(token);
    return res.json(result);
  } catch (err) {
    console.error("Get result error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
