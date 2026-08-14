import React, { useState } from 'react';
import { UserPlus, LogOut, Save, Trash2, Code2, Check, Copy, Play } from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import InviteModal from './InviteModal';

export default function RoomHeader({
  roomId,
  roomName,
  language,
  onLanguageChange,
  onClearCode,
  onSaveCode,
  onRunCode,
  onLeave,
  permission,
  isConnected,
  isRunning
}) {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const canEdit = permission === 'OWNER' || permission === 'EDIT';

  const handleSave = async () => {
    setIsSaving(true);
    await onSaveCode();
    setIsSaving(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleCopyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <>
      <header className="h-12 bg-[#252526] border-b border-[#3c3c3c] px-3 flex items-center justify-between select-none">
        {/* Left section: Logo & Room info */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-slate-100 font-bold text-base tracking-tight">
            <Code2 className="w-5 h-5 text-slate-300" />
            <span className="text-slate-100 font-semibold">CodeRoom</span>
          </div>

          <div className="h-4 w-px bg-[#3c3c3c] mx-1" />

          {/* Room ID Badge & Quick Copy Button */}
          <div className="flex items-center gap-1 bg-[#1e1e1e] border border-[#3c3c3c] rounded px-2 py-0.5">
            <span className="text-[11px] text-slate-400 font-mono">Room:</span>
            <span className="text-xs font-mono font-semibold text-slate-200">{roomId}</span>
            <button
              onClick={handleCopyRoomId}
              title="Copy Room ID"
              className="ml-1 p-0.5 text-slate-400 hover:text-slate-100 hover:bg-[#3c3c3c] rounded transition-colors"
            >
              {copiedId ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-1.5 ml-1" title={isConnected ? 'Connected to Server' : 'Connecting...'}>
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            <span className="text-[11px] text-slate-400 font-medium hidden md:inline">
              {isConnected ? 'Connected' : 'Connecting'}
            </span>
          </div>
        </div>

        {/* Right section: Toolbar actions */}
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <LanguageSelector
            language={language}
            onChange={onLanguageChange}
            disabled={!canEdit}
          />

          {/* Run Code Button */}
          <button
            onClick={onRunCode}
            disabled={isRunning}
            title="Execute code"
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 text-white rounded transition-colors disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isRunning ? 'Running...' : 'Run'}</span>
          </button>

          {/* Clear Code Button */}
          <button
            onClick={onClearCode}
            disabled={!canEdit}
            title={canEdit ? 'Clear code editor' : 'View only users cannot clear code'}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
              canEdit
                ? 'bg-[#1e1e1e] border-[#3c3c3c] hover:bg-[#333333] text-slate-300'
                : 'opacity-50 cursor-not-allowed bg-[#1e1e1e] border-[#3c3c3c] text-slate-500'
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
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
              savedSuccess
                ? 'bg-emerald-950 border-emerald-700 text-emerald-400'
                : canEdit
                ? 'bg-[#1e1e1e] border-[#3c3c3c] hover:bg-[#333333] text-slate-200'
                : 'opacity-50 cursor-not-allowed bg-[#1e1e1e] border-[#3c3c3c] text-slate-500'
            }`}
          >
            {savedSuccess ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{savedSuccess ? 'Saved' : 'Save'}</span>
          </button>

          {/* Invite Friend Button */}
          <button
            onClick={() => setIsInviteOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[#3c3c3c] hover:bg-[#474747] text-slate-100 rounded transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Invite</span>
          </button>

          {/* Leave Button */}
          <button
            onClick={onLeave}
            className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium bg-[#1e1e1e] border border-[#3c3c3c] hover:bg-[#333333] text-slate-300 rounded transition-colors"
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
