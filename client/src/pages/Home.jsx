import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Code2, PlusCircle, LogIn, Users, ShieldCheck, Zap } from 'lucide-react';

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
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between p-6">
      {/* Top Navbar */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between py-4">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-indigo-400">
          <Code2 className="w-7 h-7" />
          <span className="text-white">CodeRoom</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/create')}
            className="text-xs font-semibold px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded transition-colors"
          >
            Create Room
          </button>
        </div>
      </header>

      {/* Main Hero Content */}
      <main className="max-w-3xl w-full mx-auto my-auto text-center py-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-medium text-slate-300 mb-6">
          <Zap className="w-3.5 h-3.5 text-indigo-400" />
          <span>Real-time Socket.IO collaboration</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
          Code together in real time.
        </h1>

        <p className="text-slate-400 text-base sm:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
          Create a coding workspace, share an invite link with your peers, and write, chat, and debug code together seamlessly.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
          <button
            onClick={() => navigate('/create')}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg shadow-md transition-colors"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Create Room</span>
          </button>

          <button
            onClick={() => setShowJoinInput(!showJoinInput)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 border border-slate-700 hover:bg-slate-750 text-slate-200 font-medium rounded-lg transition-colors"
          >
            <LogIn className="w-5 h-5 text-slate-400" />
            <span>Join Room</span>
          </button>
        </div>

        {/* Quick Join Input Box */}
        {showJoinInput && (
          <form onSubmit={handleQuickJoin} className="mt-6 max-w-sm mx-auto flex items-center gap-2 animate-in fade-in duration-150">
            <input
              type="text"
              placeholder="Enter Room ID (e.g. CR-7X92K)"
              value={quickRoomId}
              onChange={(e) => setQuickRoomId(e.target.value)}
              className="flex-1 bg-slate-800 border border-slate-700 text-slate-200 text-sm px-3.5 py-2 rounded-lg focus:outline-none focus:border-indigo-500 font-mono"
            />
            <button
              type="submit"
              disabled={!quickRoomId.trim()}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg disabled:opacity-50 transition-colors"
            >
              Join
            </button>
          </form>
        )}

        {/* Features Checklist */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left max-w-2xl mx-auto border-t border-slate-800 pt-8">
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
            <Zap className="w-5 h-5 text-indigo-400 mb-2" />
            <h3 className="text-sm font-semibold text-slate-200">Instant Sync</h3>
            <p className="text-xs text-slate-400 mt-1">Socket.IO powered code synchronization with zero lag.</p>
          </div>
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
            <ShieldCheck className="w-5 h-5 text-indigo-400 mb-2" />
            <h3 className="text-sm font-semibold text-slate-200">Role Permissions</h3>
            <p className="text-xs text-slate-400 mt-1">Owner control over View-Only or Edit permissions.</p>
          </div>
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
            <Users className="w-5 h-5 text-indigo-400 mb-2" />
            <h3 className="text-sm font-semibold text-slate-200">Live Chat</h3>
            <p className="text-xs text-slate-400 mt-1">Communicate with peers and track system join/leave events.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl w-full mx-auto text-center py-4 text-xs text-slate-500 border-t border-slate-800">
        CodeRoom — Real-time collaborative editor built with Socket.IO & React
      </footer>
    </div>
  );
}
