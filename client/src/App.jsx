// client/src/App.jsx
import { useState } from "react";
import EditorPanel from "./components/EditorPanel";
import RevealPanel from "./components/RevealPanel";
import "./index.css";
import api from "./api";

function App() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [stdin, setStdin] = useState("");

  const [output, setOutput] = useState(null);
  const [error, setError] = useState(null);
  const [explanation, setExplanation] = useState("");
  const [fixedCode, setFixedCode] = useState("");
  const [testCase, setTestCase] = useState(null);

  const [submissionId, setSubmissionId] = useState(null);
  const [judgeResult, setJudgeResult] = useState(null);

  const handleRun = async () => {
    setOutput(null);
    setError(null);
    setExplanation("");
    setFixedCode("");
    setTestCase(null);

    try {
      const res = await api.submitCode({ code, language, stdin });
      console.log("submitCode response:", res);
      setSubmissionId(res.submissionId);
      setJudgeResult(res.result);

      if (res.result?.stdout) setOutput(res.result.stdout);
      if (res.result?.stderr) setError(res.result.stderr);
    } catch (err) {
      console.error("Run code error:", err);
      setError("Failed to run code. See console for details.");
    }
  };

  const handleLLM = async () => {
    if (!judgeResult) {
      alert("Run code first!");
      return;
    }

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
        res?.data ||       // axios response with data
        res;               // direct server body

      console.log("normalized payload:", payload);

      setExplanation(payload?.explanation ?? "No explanation returned.");
      setFixedCode(payload?.fixedCode ?? "No fixed code returned.");
      setTestCase(payload?.testCase ?? null);
    } catch (err) {
      console.error("LLM error:", err);
      setExplanation("LLM request failed. Check server logs.");
      setFixedCode("");
      setTestCase(null);
    }
  };

  return (
    <div className="app">
      <h1 className="title">CodeRunner</h1>

      <div className="editor-section">
        <EditorPanel
          code={code}
          setCode={setCode}
          language={language}
          setLanguage={setLanguage}
        />
      </div>

      <div className="input-section">
        <textarea
          placeholder="Custom Input (stdin)"
          value={stdin}
          onChange={(e) => setStdin(e.target.value)}
        ></textarea>

        <button onClick={handleRun}>Run Code</button>
        <button onClick={handleLLM}>Generate Explanation + Fix</button>
      </div>

      <RevealPanel
        output={output}
        error={error}
        explanation={explanation}
        fixedCode={fixedCode}
        testCase={testCase}
      />
    </div>
  );
}

export default App;
