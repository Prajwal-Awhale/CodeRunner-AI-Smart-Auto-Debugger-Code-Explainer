// server/src/utils/judge0.js
const axios = require('axios');

const BASE = process.env.JUDGE0_BASE_URL || 'https://judge0-ce.p.rapidapi.com';
const API_KEY = process.env.JUDGE0_API_KEY || '';

/**
 * Language → Judge0 ID mapping
 * (Confirm IDs based on your Judge0 instance)
 */
const languageToId = {
  javascript: 63, // Node.js
  python: 71,     // Python 3
  cpp: 54,        // C++ (GCC)
  java: 62        // Java (OpenJDK)
};

function makeHeaders() {
  const headers = { "Content-Type": "application/json" };

  // RapidAPI style
  if (API_KEY && BASE.includes("rapidapi")) {
    headers["X-RapidAPI-Key"] = API_KEY;
    headers["X-RapidAPI-Host"] = BASE.replace(/^https?:\/\//, "").split("/")[0];
  }
  // Normal Judge0 instance with Bearer token
  else if (API_KEY) {
    headers["Authorization"] = `Bearer ${API_KEY}`;
  }

  return headers;
}

async function submitToJudge0(code, language, stdin = "") {
  const language_id = languageToId[language];
  if (!language_id) throw new Error(`Unsupported language: ${language}`);

  const payload = {
    source_code: code,
    language_id,
    stdin
  };

  const headers = makeHeaders();
  const url = `${BASE.replace(/\/$/, "")}/submissions?base64_encoded=false&wait=false`;

  const res = await axios.post(url, payload, { headers });
  return res.data; // contains token
}

async function getSubmissionResult(token) {
  const headers = makeHeaders();
  const url = `${BASE.replace(/\/$/, "")}/submissions/${token}?base64_encoded=false`;
  const res = await axios.get(url, { headers });
  return res.data;
}

module.exports = { submitToJudge0, getSubmissionResult };
