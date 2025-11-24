// client/src/components/RevealPanel.jsx
import { useState, useEffect } from "react";

const RevealPanel = ({ output, error, explanation, fixedCode, testCase }) => {
  const [showOutput, setShowOutput] = useState(true);
  const [showError, setShowError] = useState(true);
  const [showExplanation, setShowExplanation] = useState(true); // auto-show for debug
  const [showFixedCode, setShowFixedCode] = useState(true); // auto-show for debug
  const [showTest, setShowTest] = useState(true); // auto-show for debug

  useEffect(() => {
    // quick visual cue for debugging in the browser console
    console.log("RevealPanel props:", { output, error, explanation, fixedCode, testCase });
  }, [output, error, explanation, fixedCode, testCase]);

  return (
    <div className="reveal-container">
      <button onClick={() => setShowOutput(!showOutput)}>Toggle Output</button>
      {showOutput && (
        <pre className="output-box">{output ? output : "No output"}</pre>
      )}

      <button onClick={() => setShowError(!showError)}>Toggle Error</button>
      {showError && (
        <pre className="error-box">{error ? error : "No errors"}</pre>
      )}

      <button onClick={() => setShowExplanation(!showExplanation)}>Toggle Explanation</button>
      {showExplanation && (
        <pre className="explanation-box">
          {explanation ? explanation : "No explanation available"}
        </pre>
      )}

      <button onClick={() => setShowFixedCode(!showFixedCode)}>Toggle Fixed Code</button>
      {showFixedCode && (
        <pre className="fixed-box">
          {fixedCode ? fixedCode : "No fixed code available"}
        </pre>
      )}

      <button onClick={() => setShowTest(!showTest)}>Toggle Test Case</button>
      {showTest && (
        <pre className="testcase-box">
          {testCase ? JSON.stringify(testCase, null, 2) : "No test case available"}
        </pre>
      )}
    </div>
  );
};

export default RevealPanel;
