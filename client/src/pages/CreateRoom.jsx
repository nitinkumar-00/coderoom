import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Code2, ArrowLeft, Plus } from 'lucide-react';
import { createRoomApi } from '../services/api';

export default function CreateRoom() {
  const navigate = useNavigate();
  const [roomName, setRoomName] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!roomName.trim() || !userName.trim()) {
      setError('Please fill in both Room Name and Your Name.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const data = await createRoomApi(roomName.trim(), language, userName.trim());

      if (data.success && data.roomId) {
        sessionStorage.setItem(`user_${data.roomId}`, JSON.stringify({
          userId: data.userId,
          name: data.userName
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

  return (
    <div className="min-h-screen bg-[#1e1e1e] text-slate-100 flex flex-col justify-center items-center p-4">
      <div className="max-w-sm w-full bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 shadow-xl">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </button>

        <div className="flex items-center gap-2 mb-1">
          <Code2 className="w-5 h-5 text-slate-300" />
          <h2 className="text-base font-bold text-white">Create Workspace</h2>
        </div>
        <p className="text-xs text-slate-400 mb-5">
          Setup a new coding room and invite your peers to collaborate.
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
              placeholder="e.g. Collaborative Session"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] text-slate-200 text-xs px-3 py-2 rounded focus:outline-none focus:border-slate-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Programming Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] text-slate-200 text-xs px-2.5 py-2 rounded focus:outline-none focus:border-slate-500 cursor-pointer"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Your Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Developer Name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] text-slate-200 text-xs px-3 py-2 rounded focus:outline-none focus:border-slate-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-1.5 mt-5 py-2 bg-[#007acc] hover:bg-[#0062a3] text-white font-medium text-xs rounded transition-colors disabled:opacity-50"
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
