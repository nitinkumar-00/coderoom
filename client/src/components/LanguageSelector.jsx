import React from 'react';
import { ChevronDown } from 'lucide-react';

const LANGUAGES = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'python', label: 'Python' },
  { id: 'java', label: 'Java' },
  { id: 'cpp', label: 'C++' }
];

export default function LanguageSelector({ language, onChange, disabled }) {
  return (
    <div className="relative inline-block text-left">
      <select
        value={language}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={`appearance-none bg-[#1e1e1e] text-slate-200 text-xs font-medium py-1 pl-2.5 pr-7 rounded border border-[#3c3c3c] focus:outline-none focus:border-slate-500 transition-colors ${
          disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:bg-[#2d2d2d]'
        }`}
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.id} value={lang.id} className="bg-[#1e1e1e] text-slate-200">
            {lang.label}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1.5 text-slate-400">
        <ChevronDown className="w-3.5 h-3.5" />
      </div>
    </div>
  );
}
