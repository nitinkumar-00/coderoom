import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Plus } from 'lucide-react';
import { createRoomApi } from '../services/api';

export default function CreateRoom() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [roomName, setRoomName] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login?redirect=/create', { replace: true });
    }
  }, [user, authLoading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!roomName.trim()) {
      setError('Please fill in the Room Name.');
      return;
    }

    if (!user) {
      navigate('/login?redirect=/create', { replace: true });
      return;
    }

    try {
      setLoading(true);
      setError('');
      const activeUserId = user.id || user.userId;
      const data = await createRoomApi(roomName.trim(), language, user.name, activeUserId);

      if (data.success && data.roomId) {
        sessionStorage.setItem(`user_${data.roomId}`, JSON.stringify({
          userId: activeUserId,
          name: user.name
        }));

        navigate(`/room/${data.roomId}`);
      } else {
        setError(data.error || 'Failed to create room.');
      }
    } catch (err) {
      console.error('Create room error:', err);
      setError(err.response?.data?.error || 'Server connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#1e1e1e] text-slate-100 flex items-center justify-center p-4">
        <div className="text-xs text-slate-400">Verifying authentication...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1e1e1e] text-slate-100 flex flex-col justify-center items-center p-4 select-none">
      <div className="max-w-sm w-full bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 shadow-xl">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </button>

        <h2 className="text-base font-bold text-white mb-1">Create Workspace</h2>
        <p className="text-xs text-slate-400 mb-5">
          Creating room as <span className="font-semibold text-emerald-400">{user.name}</span>
        </p>

        {error && (
          <div className="mb-4 p-2.5 bg-red-950/60 border border-red-800 text-red-300 text-xs rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Room Name
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="e.g. Collaborative Workspace"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] text-slate-200 text-xs px-3 py-2 rounded focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Programming Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] text-slate-200 text-xs px-2.5 py-2 rounded focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-1.5 mt-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded transition-colors disabled:opacity-50"
          >
            {loading ? (
              <span>Creating...</span>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Create Room</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
