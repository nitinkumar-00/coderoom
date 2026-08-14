import React, { useState } from 'react';
import { UserPlus, LogOut, Save, Trash2, Code2, Check } from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import InviteModal from './InviteModal';

export default function RoomHeader({
  roomId,
  roomName,
  language,
  onLanguageChange,
  onClearCode,
  onSaveCode,
  onLeave,
  permission,
  isConnected
}) {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const canEdit = permission === 'OWNER' || permission === 'EDIT';

  const handleSave = async () => {
    setIsSaving(true);
    await onSaveCode();
    setIsSaving(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <>
      <header className="h-14 bg-slate-800 border-b border-slate-700 px-4 flex items-center justify-between select-none">
        {/* Left section: Logo & Room info */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-lg tracking-tight">
            <Code2 className="w-6 h-6" />
            <span className="text-white">CodeRoom</span>
          </div>

          <div className="h-4 w-px bg-slate-700 mx-1" />

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">Room:</span>
            <span className="bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono font-semibold px-2.5 py-1 rounded">
              {roomId}
            </span>
          </div>

          <div className="flex items-center gap-1.5 ml-2" title={isConnected ? 'Server Connected' : 'Connecting...'}>
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <span className="text-xs text-slate-400 font-medium hidden md:inline">
              {isConnected ? 'Connected' : 'Connecting...'}
            </span>
          </div>
        </div>

        {/* Right section: Actions & Language */}
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <LanguageSelector
            language={language}
            onChange={onLanguageChange}
            disabled={!canEdit}
          />

          {/* Clear Code Button */}
          <button
            onClick={onClearCode}
            disabled={!canEdit}
            title={canEdit ? 'Clear code editor' : 'View only users cannot clear code'}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border transition-colors ${
              canEdit
                ? 'bg-slate-800 border-slate-700 hover:bg-red-950/40 hover:border-red-800/60 text-slate-300 hover:text-red-400'
                : 'opacity-50 cursor-not-allowed bg-slate-800 border-slate-700 text-slate-500'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>

          {/* Save Code Button */}
          <button
            onClick={handleSave}
            disabled={!canEdit || isSaving}
            title={canEdit ? 'Save code to database' : 'View only users cannot save code'}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border transition-colors ${
              savedSuccess
                ? 'bg-emerald-950/60 border-emerald-700 text-emerald-400'
                : canEdit
                ? 'bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-200'
                : 'opacity-50 cursor-not-allowed bg-slate-800 border-slate-700 text-slate-500'
            }`}
          >
            {savedSuccess ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{savedSuccess ? 'Saved' : 'Save'}</span>
          </button>

          {/* Invite Friend Button */}
          <button
            onClick={() => setIsInviteOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Invite</span>
          </button>

          {/* Leave Button */}
          <button
            onClick={onLeave}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-300 rounded transition-colors"
          >
            <LogOut className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden md:inline">Leave</span>
          </button>
        </div>
      </header>

      <InviteModal
        roomId={roomId}
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
      />
    </>
  );
}
