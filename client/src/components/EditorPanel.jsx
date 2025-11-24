// client/src/components/EditorPanel.jsx
import Editor from "@monaco-editor/react";

const EditorPanel = ({ code, setCode, language, setLanguage }) => {
  return (
    <div className="editor-box">
      <div className="editor-header">
        <label>Language: </label>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="lang-select"
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="cpp">C++</option>
          <option value="java">Java</option>
        </select>
      </div>

      <Editor
        height="300px"
        defaultLanguage={language}
        language={language}
        value={code}
        onChange={(value) => setCode(value)}
        theme="vs-dark"
      />
    </div>
  );
};

export default EditorPanel;
