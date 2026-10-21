import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [quickRoomId, setQuickRoomId] = useState('');
  const [showJoinInput, setShowJoinInput] = useState(false);

  const handleCreateClick = () => {
    if (user) {
      navigate('/create');
    } else {
      navigate('/login?redirect=/create');
    }
  };

  const handleQuickJoin = (e) => {
    e.preventDefault();
    if (quickRoomId.trim()) {
      const formattedRoomId = quickRoomId.trim().toUpperCase();
      if (user) {
        navigate(`/join/${formattedRoomId}`);
      } else {
        navigate(`/login?redirect=/join/${formattedRoomId}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#1e1e1e] text-slate-100 flex flex-col justify-between p-6 select-none font-sans">
      {/* Top Navbar */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between py-4 border-b border-[#3c3c3c]">
        <div className="flex items-center gap-2 font-bold text-lg text-slate-100">
          <span>CodeRoom</span>
        </div>

        {/* Top Right Auth Actions */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#252526] border border-[#3c3c3c] rounded text-xs">
                <User className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-semibold text-slate-200">{user.name}</span>
              </div>
              <button
                onClick={logout}
                title="Log out of account"
                className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 bg-[#252526] border border-[#3c3c3c] hover:bg-[#333333] text-slate-300 rounded transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 text-slate-400" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-xs font-semibold px-3.5 py-1.5 bg-[#252526] border border-[#3c3c3c] hover:bg-[#2d2d2d] text-slate-200 rounded transition-colors"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="text-xs font-semibold px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded transition-colors"
              >
                Signup
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-2xl w-full mx-auto my-auto text-center py-12">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
          Real-Time Collaborative Code Editor
        </h1>

        <p className="text-slate-300 text-sm mb-8 max-w-lg mx-auto leading-relaxed">
          A clean, real-time code editor workspace. Create a room, share the room link, write and execute code live, and collaborate seamlessly.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-sm mx-auto">
          <button
            onClick={handleCreateClick}
            className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded transition-colors"
          >
            Create Room
          </button>

          <button
            onClick={() => setShowJoinInput(!showJoinInput)}
            className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 bg-[#252526] border border-[#3c3c3c] hover:bg-[#2d2d2d] text-slate-200 font-semibold text-xs rounded transition-colors"
          >
            Join Room
          </button>
        </div>

        {/* Quick Join Input Box */}
        {showJoinInput && (
          <form onSubmit={handleQuickJoin} className="mt-5 max-w-xs mx-auto flex items-center gap-2 animate-in fade-in duration-150">
            <input
              type="text"
              placeholder="Enter Room ID (e.g. CR-7X92K)"
              value={quickRoomId}
              onChange={(e) => setQuickRoomId(e.target.value)}
              className="flex-1 bg-[#252526] border border-[#3c3c3c] text-slate-200 text-xs px-3 py-2 rounded focus:outline-none focus:border-emerald-500 font-mono"
            />
            <button
              type="submit"
              disabled={!quickRoomId.trim()}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded disabled:opacity-50 transition-colors"
            >
              Join
            </button>
          </form>
        )}

        {/* Feature Cards */}
        <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left max-w-xl mx-auto border-t border-[#3c3c3c] pt-6">
          <div className="p-4 bg-[#252526] border border-[#3c3c3c] rounded">
            <h3 className="text-xs font-bold text-emerald-400 mb-1">Live Execution</h3>
            <p className="text-[11px] text-slate-300 leading-normal">Execute JavaScript, Python, C++, and Java code with real-time terminal output console.</p>
          </div>
          <div className="p-4 bg-[#252526] border border-[#3c3c3c] rounded">
            <h3 className="text-xs font-bold text-emerald-400 mb-1">Role Permissions</h3>
            <p className="text-[11px] text-slate-300 leading-normal">Room owner controls member edit and view-only permissions in real time.</p>
          </div>
          <div className="p-4 bg-[#252526] border border-[#3c3c3c] rounded">
            <h3 className="text-xs font-bold text-emerald-400 mb-1">Real-Time Sync</h3>
            <p className="text-[11px] text-slate-300 leading-normal">Instant code synchronization and live chat powered by Socket.IO.</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl w-full mx-auto text-center py-3 text-xs text-slate-500 border-t border-[#3c3c3c]">
        CodeRoom — Real-Time Collaborative Workspace
      </footer>
    </div>
  );
}
