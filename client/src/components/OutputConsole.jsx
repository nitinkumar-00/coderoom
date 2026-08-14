import React from 'react';
import { Terminal, Trash2, ChevronDown, ChevronUp, Play, CheckCircle2, AlertCircle } from 'lucide-react';

export default function OutputConsole({
  output,
  isRunning,
  isOpen,
  onToggle,
  onClear,
  ranBy
}) {
  if (!isOpen) {
    return (
      <div
        onClick={onToggle}
        className="h-8 bg-[#1e1e1e] border-t border-[#3c3c3c] px-4 flex items-center justify-between cursor-pointer hover:bg-[#252526] select-none text-xs text-slate-400"
      >
        <div className="flex items-center gap-2 font-mono">
          <Terminal className="w-3.5 h-3.5 text-slate-400" />
          <span>Output Console</span>
          {output && (
            <span className={`px-1.5 py-0.5 rounded text-[10px] ${output.error ? 'bg-red-950 text-red-300' : 'bg-slate-800 text-slate-300'}`}>
              {output.error ? 'Error' : 'Ready'}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <ChevronUp className="w-4 h-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-48 bg-[#1e1e1e] border-t border-[#3c3c3c] flex flex-col font-mono text-xs select-none">
      {/* Console Header */}
      <div className="h-8 bg-[#252526] px-3 flex items-center justify-between border-b border-[#3c3c3c]">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-slate-300" />
          <span className="font-sans font-semibold text-slate-200">Terminal Output</span>
          
          {isRunning ? (
            <span className="flex items-center gap-1 text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded text-[11px] animate-pulse">
              <Play className="w-3 h-3 fill-current" /> Running code...
            </span>
          ) : output ? (
            <span className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] ${
              output.error ? 'bg-red-950/80 text-red-300 border border-red-800' : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
            }`}>
              {output.error ? <AlertCircle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
              <span>{output.executionTime || '0ms'}</span>
              {ranBy && <span className="text-slate-400 ml-1">({ranBy})</span>}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {output && (
            <button
              onClick={onClear}
              title="Clear output console"
              className="p-1 text-slate-400 hover:text-slate-200 hover:bg-[#3c3c3c] rounded transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={onToggle}
            title="Minimize console"
            className="p-1 text-slate-400 hover:text-slate-200 hover:bg-[#3c3c3c] rounded transition-colors"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Output Content */}
      <div className="flex-1 p-3 overflow-y-auto bg-[#0d1117] text-slate-200 leading-relaxed">
        {isRunning ? (
          <div className="text-amber-400/90 italic">Executing code on server...</div>
        ) : !output ? (
          <div className="text-slate-500 italic">Click "▶ Run" to execute code and see stdout/stderr here.</div>
        ) : (
          <div className="space-y-2">
            {output.stdout && (
              <pre className="whitespace-pre-wrap font-mono text-slate-200 text-xs selection:bg-slate-700">
                {output.stdout}
              </pre>
            )}

            {output.stderr && (
              <pre className="whitespace-pre-wrap font-mono text-red-400 text-xs bg-red-950/30 p-2 rounded border border-red-900/40">
                {output.stderr}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
