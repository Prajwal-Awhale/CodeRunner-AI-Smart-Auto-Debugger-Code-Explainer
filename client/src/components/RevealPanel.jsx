// client/src/components/RevealPanel.jsx
import React, { useState } from "react";

const CopyButton = ({ text }) => {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text || "");
      // small user-friendly toast replacement
      const el = document.createElement("div");
      el.className = "copy-toast";
      el.textContent = "Copied!";
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1200);
    } catch {
      alert("Copy failed (browser may block clipboard)");
    }
  };
  return (
    <button className="mini-btn" onClick={handleCopy} title="Copy">
      Copy
    </button>
  );
};

const Skeleton = ({ lines = 4 }) => {
  return (
    <div className="skeleton">
      {Array.from({ length: lines }).map((_, i) => (
        <div className="skeleton-line" key={i} />
      ))}
    </div>
  );
};

const RevealPanel = ({ output, error, explanation, fixedCode, testCase, loading }) => {
  const [tab, setTab] = useState("output");

  return (
    <div className="reveal-panel">
      <div className="tabs">
        <button className={`tab ${tab === "output" ? "active" : ""}`} onClick={() => setTab("output")}>Output</button>
        <button className={`tab ${tab === "error" ? "active" : ""}`} onClick={() => setTab("error")}>Error</button>
        <button className={`tab ${tab === "explanation" ? "active" : ""}`} onClick={() => setTab("explanation")}>Explanation</button>
        <button className={`tab ${tab === "fixed" ? "active" : ""}`} onClick={() => setTab("fixed")}>Fixed Code</button>
      </div>

      <div className="tab-content">
        {tab === "output" && (
          <div className="content-block">
            <div className="content-header">
              <div>Stdout</div>
              <div className="header-actions">
                <CopyButton text={String(output || "")} />
              </div>
            </div>

            {loading ? (
              <Skeleton lines={6} />
            ) : (
              <pre className="output-box">{output ? String(output) : "No output"}</pre>
            )}
          </div>
        )}

        {tab === "error" && (
          <div className="content-block">
            <div className="content-header">
              <div>Stderr</div>
              <div className="header-actions">
                <CopyButton text={String(error || "")} />
              </div>
            </div>

            {loading ? (
              <Skeleton lines={4} />
            ) : (
              <pre className="error-box">{error ? String(error) : "No errors"}</pre>
            )}
          </div>
        )}

        {tab === "explanation" && (
          <div className="content-block">
            <div className="content-header">
              <div>AI Explanation</div>
              <div className="header-actions">
                <CopyButton text={String(explanation || "")} />
              </div>
            </div>

            {loading ? (
              <Skeleton lines={8} />
            ) : (
              <pre className="explanation-box">{explanation ? String(explanation) : "No explanation available."}</pre>
            )}
          </div>
        )}

        {tab === "fixed" && (
          <div className="content-block">
            <div className="content-header">
              <div>Fixed Code</div>
              <div className="header-actions">
                <CopyButton text={String(fixedCode || "")} />
              </div>
            </div>

            {loading ? (
              <Skeleton lines={8} />
            ) : (
              <pre className="fixed-box">{fixedCode ? String(fixedCode) : "No fixed code available."}</pre>
            )}
          </div>
        )}
      </div>

      {testCase && (
        <div className="testcase-area">
          <h5>Suggested Test Case</h5>
          <pre className="testcase-box">{JSON.stringify(testCase, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

export default RevealPanel;
