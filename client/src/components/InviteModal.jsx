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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 select-none">
      <div className="bg-[#252526] border border-[#3c3c3c] rounded-lg shadow-xl max-w-md w-full p-5 text-slate-100 animate-in fade-in zoom-in duration-150 font-sans">
        <div className="flex items-center justify-between pb-3 border-b border-[#3c3c3c]">
          <div className="flex items-center gap-2 font-semibold text-sm text-slate-100">
            <Link2 className="w-4 h-4 text-emerald-400" />
            <span>Invite Friend</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <p className="text-xs text-slate-300 leading-relaxed">
            Share this invite link with your peers to collaborate in real-time in this room:
          </p>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              Room ID: <span className="text-emerald-400 font-mono">{roomId}</span>
            </label>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="text"
                readOnly
                value={joinUrl}
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] text-slate-200 text-xs font-mono px-3 py-2 rounded focus:outline-none"
              />
              <button
                onClick={handleCopy}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                  copied
                    ? 'bg-emerald-700 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium bg-[#3c3c3c] hover:bg-[#474747] text-slate-200 rounded transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
