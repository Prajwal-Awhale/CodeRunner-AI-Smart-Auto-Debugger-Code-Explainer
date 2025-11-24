// client/src/App.jsx
import React, { useEffect, useState } from "react";
import EditorPanel from "./components/EditorPanel";
import RevealPanel from "./components/RevealPanel";
import "./index.css";
import api from "./api";

export default function App() {
  const [code, setCode] = useState("// Try: console.log('Hello World');");
  const [language, setLanguage] = useState("javascript");
  const [stdin, setStdin] = useState("");

  const [output, setOutput] = useState(null);
  const [error, setError] = useState(null);
  const [explanation, setExplanation] = useState("");
  const [fixedCode, setFixedCode] = useState("");
  const [testCase, setTestCase] = useState(null);

  const [submissionId, setSubmissionId] = useState(null);
  const [judgeResult, setJudgeResult] = useState(null);

  const [running, setRunning] = useState(false);
  const [analysing, setAnalysing] = useState(false);

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("cr-theme") || "dark";
  });


  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("cr-theme", theme);
  }, [theme]);

  // Run code -> calls backend run/submit
  const handleRun = async () => {
    setRunning(true);
    setOutput(null);
    setError(null);
    setExplanation("");
    setFixedCode("");
    setTestCase(null);

    try {
      const res = await api.submitCode({ code, language, stdin });
      console.log("submitCode response:", res);

      // Normalize server response: support different shapes
      const body = res?.data || res;
      setSubmissionId(body.submissionId || body._id || body.id || null);
      setJudgeResult(body.result || body);

      if (body.result?.stdout) setOutput(body.result.stdout);
      if (body.result?.stderr) setError(body.result.stderr);
      if (body.stdout) setOutput(body.stdout);
      if (body.stderr) setError(body.stderr);
    } catch (err) {
      console.error("Run code error:", err);
      setError("Failed to run code. Check server logs (see console).");
    } finally {
      setRunning(false);
    }
  };

  // Ask LLM to explain + fix
  const handleLLM = async () => {
    if (!judgeResult) {
      alert("Run code first (so the judgeResult can be sent to the LLM).");
      return;
    }

    setAnalysing(true);
    setExplanation("");
    setFixedCode("");
    setTestCase(null);

    try {
      const res = await api.getLLM({
        submissionId,
        code,
        language,
        judgeResult
      });

      console.log("raw getLLM response (from api.getLLM):", res);

      // Normalize possible shapes:
      const payload =
        res?.data?.data || // axios response with data.data
        res?.data || // axios response with data
        res || // direct server body
        {};

      // Be permissive: check several keys and fallbacks
      const explanationVal =
        payload.explanation ||
        payload.explain ||
        payload.raw ||
        payload.message ||
        (typeof payload === "string" ? payload : "") ||
        "No explanation returned.";

      const fixedCodeVal =
        payload.fixedCode ||
        payload.fixed_code ||
        payload.fixed ||
        "";

      const testCaseVal = payload.testCase || payload.test_case || payload.test || null;

      setExplanation(String(explanationVal));
      setFixedCode(String(fixedCodeVal));
      setTestCase(testCaseVal);
    } catch (err) {
      console.error("LLM error:", err);
      setExplanation("LLM request failed. Check server logs.");
      setFixedCode("");
      setTestCase(null);
    } finally {
      setAnalysing(false);
    }
  };

  return (
   <div className="app-root">
  <header className="topbar">
    <div className="brand">
      <img
        src="https://imgs.search.brave.com/TBYe4mc53Jtv3_Sg-fi4liebzimgbNQ6n1nm5YHxkkQ/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9jc21z/c2VuZ2cub3JnL2lt/YWdlcy9jc21zc2Vu/Z2cuanBn"
        alt="logo"
        className="brand-logo"
        style={{ width: "100px", height: "100px", objectFit: "contain" }}
      />
      <div>
        <div className="brand-title">CodeRunner AI</div>
        <div className="brand-sub">Smart Auto-Debugger & Code Explainer</div>
      </div>
    </div>

        <div className="top-actions">
          <div className="status-badges">
            <div className={`badge ${running ? "badge-running" : "badge-idle"}`}>
              {running ? "Running" : "Ready"}
            </div>
            <div className={`badge ${analysing ? "badge-analysing" : "badge-idle"}`}>
              {analysing ? "Analysing" : "Idle"}
            </div>
          </div>

          <div className="controls">
            <button
              className="btn btn-ghost"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              title="Toggle theme"
            >
              {theme === "dark" ? "🌙 Dark" : "☀️ Light"}
            </button>
          </div>
        </div>
      </header>

      <main className="layout-grid">
        <aside className="left-panel">
          <div className="panel card">
            <h3>Projects</h3>
            <ul className="project-list">
              <li className="project active">CodeRunner</li>
              <li className="project">CineFlix</li>
              <li className="project">Playground</li>
            </ul>

            <hr />

            <h4>Quick tips</h4>
            <ol className="tips">
              <li>Click <strong>Run</strong> to execute code.</li>
              <li>Then click <strong>Generate Explanation</strong> to auto-debug.</li>
              <li>Use the language selector in the editor.</li>
            </ol>

            <div style={{ marginTop: 12 }}>
              <small className="muted">Logged: demo user</small>
            </div>
          </div>
        </aside>

        <section className="center-panel">
          <div className="panel card editor-card">
            <div className="editor-toolbar">
              <div className="left">
                <label className="label">Language</label>
               <select
  value={language}
  onChange={(e) => setLanguage(e.target.value)}
  className="bg-slate-800 text-slate-100 border border-slate-700 rounded px-2 py-1 text-sm focus:bg-slate-800"
>

                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="cpp">C++</option>
                  <option value="java">Java</option>
                </select>
              </div>

              <div className="right">
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setCode("");
                    setOutput(null);
                    setExplanation("");
                    setFixedCode("");
                  }}
                >
                  Clear
                </button>

                <button className="btn" onClick={handleRun} disabled={running}>
                  {running ? (
                    <>
                      <span className="spinner sm" /> Running...
                    </>
                  ) : (
                    "Run"
                  )}
                </button>

                <button
                  className="btn btn-accent"
                  onClick={handleLLM}
                  disabled={analysing || running}
                  title="Generate explanation and suggested fix"
                >
                  {analysing ? (
                    <>
                      <span className="spinner sm" /> Thinking...
                    </>
                  ) : (
                    "Generate Explanation"
                  )}
                </button>
              </div>
            </div>

            <EditorPanel code={code} setCode={setCode} language={language} setLanguage={setLanguage} />

            <textarea
              className="stdin-input"
              placeholder="Custom input (stdin)"
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
            />
          </div>
        </section>

        <aside className="right-panel">
          <div className="panel card">
            <h3>Output & AI</h3>
            <RevealPanel
              output={output}
              error={error}
              explanation={explanation}
              fixedCode={fixedCode}
              testCase={testCase}
              loading={running || analysing}
            />
          </div>
        </aside>
      </main>

      <footer className="footer">
        Built with ❤️ — by PRAJWAL PATIL .
      </footer>
    </div>
  );
}
