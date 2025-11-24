// client/src/components/EditorPanel.jsx
import React from "react";
import Editor from "@monaco-editor/react";

const EditorPanel = ({ code, setCode, language, setLanguage }) => {
  return (
    <div className="editor-panel">
      <Editor
        height="420px"
        defaultLanguage={language}
        language={language}
        value={code}
        onChange={(value) => setCode(value)}
        theme={document.documentElement.getAttribute("data-theme") === "light" ? "light" : "vs-dark"}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          formatOnType: true,
          wordWrap: "on",
          tabSize: 2,
        }}
      />
    </div>
  );
};

export default EditorPanel;
