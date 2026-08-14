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
        className={`appearance-none bg-slate-800 text-slate-200 text-sm font-medium py-1.5 pl-3 pr-8 rounded border border-slate-700 focus:outline-none focus:border-slate-500 transition-colors ${
          disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:bg-slate-750'
        }`}
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.id} value={lang.id} className="bg-slate-800 text-slate-200">
            {lang.label}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
        <ChevronDown className="w-4 h-4" />
      </div>
    </div>
  );
}
