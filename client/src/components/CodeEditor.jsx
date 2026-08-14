import React, { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import OutputConsole from './OutputConsole';

export default function CodeEditor({
  code,
  language,
  onChange,
  permission,
  output,
  isRunning,
  isConsoleOpen,
  onToggleConsole,
  onClearConsole,
  ranBy
}) {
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
    <div className="relative w-full h-full bg-[#1e1e1e] flex flex-col min-w-0 overflow-hidden">
      {isReadOnly && (
        <div className="bg-[#2d2d2d] border-b border-[#3c3c3c] px-3 py-1 text-xs text-amber-300 flex items-center justify-between z-10 select-none">
          <span>🔒 Read-Only Mode (VIEW permission)</span>
        </div>
      )}

      {/* Editor Main Canvas */}
      <div className="flex-1 w-full h-full min-h-0">
        <Editor
          height="100%"
          language={monacoLanguageMap[language] || 'javascript'}
          value={code}
          theme="vs-dark"
          onMount={handleEditorDidMount}
          onChange={handleEditorChange}
          options={{
            readOnly: isReadOnly,
            fontSize: 13,
            fontFamily: 'Consolas, "Courier New", monospace',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            lineNumbers: 'on',
            tabSize: 2,
            wordWrap: 'on',
            padding: { top: 8, bottom: 8 },
            renderLineHighlight: 'all',
            cursorBlinking: 'smooth'
          }}
        />
      </div>

      {/* Output Terminal Console */}
      <OutputConsole
        output={output}
        isRunning={isRunning}
        isOpen={isConsoleOpen}
        onToggle={onToggleConsole}
        onClear={onClearConsole}
        ranBy={ranBy}
      />
    </div>
  );
}
