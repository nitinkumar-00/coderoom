import React, { useState } from 'react';
import { X, Copy, Check, Link2 } from 'lucide-react';

export default function InviteModal({ roomId, isOpen, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const joinUrl = `${window.location.origin}/join/${roomId}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(joinUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-w-md w-full p-6 text-slate-100 animate-in fade-in zoom-in duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-slate-700">
          <div className="flex items-center gap-2 font-semibold text-lg text-slate-100">
            <Link2 className="w-5 h-5 text-indigo-400" />
            <span>Invite Friend</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <p className="text-sm text-slate-300">
            Share this invite link with your friends to collaborate in real-time in this room:
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Room ID: <span className="text-slate-200 font-mono">{roomId}</span>
            </label>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="text"
                readOnly
                value={joinUrl}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm font-mono px-3 py-2 rounded focus:outline-none"
              />
              <button
                onClick={handleCopy}
                className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded transition-colors whitespace-nowrap ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-sm font-medium bg-slate-700 hover:bg-slate-600 text-slate-200 rounded transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
