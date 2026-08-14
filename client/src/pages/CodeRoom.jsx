import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import RoomHeader from '../components/RoomHeader';
import CodeEditor from '../components/CodeEditor';
import Members from '../components/Members';
import Chat from '../components/Chat';
import { useSocket } from '../hooks/useSocket';
import { saveRoomApi } from '../services/api';
import { AlertTriangle } from 'lucide-react';

export default function CodeRoom() {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const [userInfo, setUserInfo] = useState(null);
  const [promptName, setPromptName] = useState('');
  const [nameError, setNameError] = useState('');

  useEffect(() => {
    const saved = sessionStorage.getItem(`user_${roomId}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.userId && parsed.name) {
          setUserInfo(parsed);
          return;
        }
      } catch (e) {}
    }
  }, [roomId]);

  const handleSetPromptName = (e) => {
    e.preventDefault();
    if (!promptName.trim()) {
      setNameError('Please enter your name');
      return;
    }
    const newUserId = 'usr_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    const newInfo = { userId: newUserId, name: promptName.trim() };
    sessionStorage.setItem(`user_${roomId}`, JSON.stringify(newInfo));
    setUserInfo(newInfo);
  };

  const userId = userInfo?.userId;
  const userName = userInfo?.name;

  const {
    isConnected,
    roomState,
    members,
    messages,
    currentCode,
    language,
    permission,
    toastMessage,
    isRemoved,
    output,
    isRunning,
    isConsoleOpen,
    ranBy,
    showToast,
    emitCodeChange,
    emitClearCode,
    emitLanguageChange,
    emitPermissionChange,
    emitRemoveMember,
    emitSendMessage,
    emitRunCode,
    clearOutput,
    toggleConsole
  } = useSocket(roomId, userId, userName);

  const isOwner = roomState ? roomState.owner === userId : false;

  const handleSaveCode = async () => {
    if (!userId || !roomId) return;
    try {
      await saveRoomApi(roomId, currentCode, language, userId);
      showToast('Code saved successfully to database.', 'success');
    } catch (err) {
      console.error('Save code error:', err);
      showToast('Failed to save code state.', 'error');
    }
  };

  const handleLeave = () => {
    navigate('/');
  };

  if (!userInfo) {
    return (
      <div className="min-h-screen bg-[#1e1e1e] text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-sm w-full bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 shadow-xl">
          <h2 className="text-base font-bold text-white mb-2">Enter Workspace</h2>
          <p className="text-xs text-slate-400 mb-4">
            Please enter your name to join Room <span className="font-mono text-indigo-400">{roomId}</span>
          </p>

          {nameError && (
            <div className="mb-3 text-xs text-red-400 bg-red-950/50 p-2 rounded border border-red-800">
              {nameError}
            </div>
          )}

          <form onSubmit={handleSetPromptName} className="space-y-4">
            <input
              type="text"
              required
              autoFocus
              placeholder="Your Name"
              value={promptName}
              onChange={(e) => setPromptName(e.target.value)}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] text-slate-200 text-sm px-3.5 py-2 rounded focus:outline-none focus:border-slate-500"
            />
            <button
              type="submit"
              className="w-full py-2 bg-[#007acc] hover:bg-[#0062a3] text-white font-medium text-xs rounded transition-colors"
            >
              Enter Workspace
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (isRemoved) {
    return (
      <div className="min-h-screen bg-[#1e1e1e] text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 shadow-xl text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-950 border border-red-800 flex items-center justify-center mx-auto text-red-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-white">Removed From Room</h2>
          <p className="text-xs text-slate-400">
            You have been removed from this room by the room owner.
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-[#007acc] hover:bg-[#0062a3] text-white text-xs font-medium rounded transition-colors"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-[#1e1e1e] text-slate-100 overflow-hidden font-sans">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className={`fixed top-14 right-4 z-50 px-3.5 py-2 rounded shadow-xl text-xs font-medium border flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200 ${
          toastMessage.type === 'error' ? 'bg-red-950 border-red-800 text-red-200' :
          toastMessage.type === 'warning' ? 'bg-amber-950 border-amber-800 text-amber-200' :
          toastMessage.type === 'success' ? 'bg-emerald-950 border-emerald-800 text-emerald-200' :
          'bg-[#252526] border-[#3c3c3c] text-slate-200'
        }`}>
          <span>{toastMessage.msg}</span>
        </div>
      )}

      {/* Header */}
      <RoomHeader
        roomId={roomId}
        roomName={roomState?.name || 'CodeRoom Workspace'}
        language={language}
        onLanguageChange={emitLanguageChange}
        onClearCode={emitClearCode}
        onSaveCode={handleSaveCode}
        onRunCode={emitRunCode}
        onLeave={handleLeave}
        permission={permission}
        isConnected={isConnected}
        isRunning={isRunning}
      />

      {/* Workspace Main Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Members */}
        <div className="w-56 flex-shrink-0 hidden md:block">
          <Members
            members={members}
            currentUserId={userId}
            isOwner={isOwner}
            onPermissionChange={emitPermissionChange}
            onRemoveMember={emitRemoveMember}
          />
        </div>

        {/* Center: Code Editor + Output Console */}
        <div className="flex-1 h-full min-w-0 flex flex-col">
          <CodeEditor
            code={currentCode}
            language={language}
            onChange={emitCodeChange}
            permission={permission}
            output={output}
            isRunning={isRunning}
            isConsoleOpen={isConsoleOpen}
            onToggleConsole={toggleConsole}
            onClearConsole={clearOutput}
            ranBy={ranBy}
          />
        </div>

        {/* Right Sidebar: Chat */}
        <div className="w-72 flex-shrink-0 hidden lg:block">
          <Chat
            messages={messages}
            onSendMessage={emitSendMessage}
            currentUserId={userId}
          />
        </div>
      </div>
    </div>
  );
}
