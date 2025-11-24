// client/src/api.js
import axios from "axios";

const API_BASE = "http://localhost:4000/api";

const api = {
  // ---- Run Code (Judge0) ----
  async submitCode({ code, language, stdin }) {
    try {
      const res = await axios.post(`${API_BASE}/run/submit`, {
        code,
        language,
        stdin
      });
      return res.data; // server body (contains: submissionId, token, result)
    } catch (err) {
      console.error("submitCode error:", err.response?.data || err.message || err);
      throw err;
    }
  },

  // ---- LLM: Explanation + Fix + Test ----
  async getLLM({ submissionId, code, language, judgeResult }) {
    try {
      const res = await axios.post(`${API_BASE}/llm/analyze`, {
        submissionId,
        code,
        language,
        judgeResult
      });

      // Return the server body directly so frontend receives:
      // { ok: true, explanation, fixedCode, testCase, raw }
      return res.data;
    } catch (err) {
      console.error("getLLM error:", err.response?.data || err.message || err);
      // forward the error so caller can handle it
      throw err;
    }
  }
};

export default api;
