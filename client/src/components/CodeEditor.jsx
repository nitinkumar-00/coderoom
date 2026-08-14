import React, { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';

export default function CodeEditor({ code, language, onChange, permission }) {
  const isRemoteChange = useRef(false);
  const editorRef = useRef(null);

  const isReadOnly = permission === 'VIEW';

  const monacoLanguageMap = {
    javascript: 'javascript',
    python: 'python',
    java: 'java',
    cpp: 'cpp'
  };

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
  };

  const handleEditorChange = (value) => {
    if (isReadOnly) return;
    if (onChange && !isRemoteChange.current) {
      onChange(value || '');
    }
  };

  // Sync remote code into editor without triggering onChange emit loop
  useEffect(() => {
    if (editorRef.current) {
      const currentEditorValue = editorRef.current.getValue();
      if (currentEditorValue !== code) {
        isRemoteChange.current = true;
        editorRef.current.setValue(code || '');
        isRemoteChange.current = false;
      }
    }
  }, [code]);

  return (
    <div className="relative w-full h-full bg-[#1e1e1e] flex flex-col">
      {isReadOnly && (
        <div className="bg-amber-950/40 border-b border-amber-800/40 px-3 py-1 text-xs text-amber-300 flex items-center justify-between z-10 select-none">
          <span>🔒 Read-Only Mode (You have VIEW permission only)</span>
        </div>
      )}
      <div className="flex-1 w-full h-full">
        <Editor
          height="100%"
          language={monacoLanguageMap[language] || 'javascript'}
          value={code}
          theme="vs-dark"
          onMount={handleEditorDidMount}
          onChange={handleEditorChange}
          options={{
            readOnly: isReadOnly,
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            lineNumbers: 'on',
            tabSize: 2,
            wordWrap: 'on',
            padding: { top: 12, bottom: 12 },
            renderLineHighlight: 'all',
            cursorBlinking: 'smooth'
          }}
        />
      </div>
    </div>
  );
}
