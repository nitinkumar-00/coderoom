import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Code2, Plus, LogIn, Terminal, Shield, MessageSquare, Play } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const [quickRoomId, setQuickRoomId] = useState('');
  const [showJoinInput, setShowJoinInput] = useState(false);

  const handleQuickJoin = (e) => {
    e.preventDefault();
    if (quickRoomId.trim()) {
      navigate(`/join/${quickRoomId.trim().toUpperCase()}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#1e1e1e] text-slate-100 flex flex-col justify-between p-6 select-none font-sans">
      {/* Top Navbar */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between py-4 border-b border-[#3c3c3c]">
        <div className="flex items-center gap-2 font-bold text-lg text-slate-100">
          <Code2 className="w-6 h-6 text-slate-300" />
          <span>CodeRoom</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/create')}
            className="text-xs font-medium px-3.5 py-1.5 bg-[#007acc] hover:bg-[#0062a3] text-white rounded transition-colors"
          >
            Create Room
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-2xl w-full mx-auto my-auto text-center py-12">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-100 mb-3">
          Real-Time Collaborative Code Editor
        </h1>

        <p className="text-slate-400 text-sm mb-8 max-w-lg mx-auto leading-relaxed">
          Simple, practical coding workspace for developers. Create a room, share the room ID, edit code together, run scripts live, and manage permissions.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-sm mx-auto">
          <button
            onClick={() => navigate('/create')}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-[#007acc] hover:bg-[#0062a3] text-white font-medium text-xs rounded transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Room</span>
          </button>

          <button
            onClick={() => setShowJoinInput(!showJoinInput)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-[#252526] border border-[#3c3c3c] hover:bg-[#2d2d2d] text-slate-200 font-medium text-xs rounded transition-colors"
          >
            <LogIn className="w-4 h-4 text-slate-400" />
            <span>Join Room</span>
          </button>
        </div>

        {/* Join Room Form */}
        {showJoinInput && (
          <form onSubmit={handleQuickJoin} className="mt-5 max-w-xs mx-auto flex items-center gap-2 animate-in fade-in duration-150">
            <input
              type="text"
              placeholder="Enter Room ID (e.g. CR-7X92K)"
              value={quickRoomId}
              onChange={(e) => setQuickRoomId(e.target.value)}
              className="flex-1 bg-[#252526] border border-[#3c3c3c] text-slate-200 text-xs px-3 py-2 rounded focus:outline-none focus:border-slate-500 font-mono"
            />
            <button
              type="submit"
              disabled={!quickRoomId.trim()}
              className="px-3.5 py-2 bg-[#007acc] hover:bg-[#0062a3] text-white text-xs font-medium rounded disabled:opacity-50 transition-colors"
            >
              Join
            </button>
          </form>
        )}

        {/* Core Capabilities */}
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left max-w-xl mx-auto border-t border-[#3c3c3c] pt-6">
          <div className="p-3 bg-[#252526] border border-[#3c3c3c] rounded">
            <Play className="w-4 h-4 text-emerald-400 mb-1.5" />
            <h3 className="text-xs font-semibold text-slate-200">Live Execution</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Run JavaScript, Python, C++, Java code live with output terminal.</p>
          </div>
          <div className="p-3 bg-[#252526] border border-[#3c3c3c] rounded">
            <Shield className="w-4 h-4 text-amber-400 mb-1.5" />
            <h3 className="text-xs font-semibold text-slate-200">Permissions</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Control View-Only vs Can Edit rights for every room member.</p>
          </div>
          <div className="p-3 bg-[#252526] border border-[#3c3c3c] rounded">
            <MessageSquare className="w-4 h-4 text-indigo-400 mb-1.5" />
            <h3 className="text-xs font-semibold text-slate-200">Real-time Sync & Chat</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Socket.IO instant code changes & live room messaging.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl w-full mx-auto text-center py-3 text-xs text-slate-500 border-t border-[#3c3c3c]">
        CodeRoom — Lightweight Collaborative Developer Workspace
      </footer>
    </div>
  );
}
