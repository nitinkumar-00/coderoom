import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Code2, ArrowLeft, PlusCircle } from 'lucide-react';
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
        // Store user identity for room session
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
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full bg-slate-800 border border-slate-700 rounded-xl shadow-xl p-6 sm:p-8">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </button>

        <div className="flex items-center gap-2 mb-2">
          <Code2 className="w-6 h-6 text-indigo-400" />
          <h2 className="text-xl font-bold text-white">Create a CodeRoom</h2>
        </div>
        <p className="text-xs text-slate-400 mb-6">
          Set up a new workspace and invite collaborators to code together in real-time.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-950/60 border border-red-800 text-red-300 text-xs rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Room Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. React Debugging Session"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm px-3.5 py-2 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Programming Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm px-3 py-2 rounded-lg focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Your Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Nitin"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm px-3.5 py-2 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 mt-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-lg shadow transition-colors disabled:opacity-50"
          >
            {loading ? (
              <span>Creating Room...</span>
            ) : (
              <>
                <PlusCircle className="w-4 h-4" />
                <span>Create Room</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
