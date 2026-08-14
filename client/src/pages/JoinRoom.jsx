import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Code2, LogIn, AlertCircle } from 'lucide-react';
import { getRoomApi, joinRoomApi } from '../services/api';

export default function JoinRoom() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [roomDetails, setRoomDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getRoomApi(roomId);
        if (data.success && data.room) {
          setRoomDetails(data.room);
          
          // Check if session user already exists
          const savedSession = sessionStorage.getItem(`user_${roomId}`);
          if (savedSession) {
            const parsed = JSON.parse(savedSession);
            if (parsed.name) {
              setUserName(parsed.name);
            }
          }
        } else {
          setError('Room not found or link is invalid.');
        }
      } catch (err) {
        console.error('Fetch room error:', err);
        setError('Room not found. Please check the Room ID.');
      } finally {
        setLoading(false);
      }
    };

    if (roomId) {
      fetchRoom();
    }
  }, [roomId]);

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!userName.trim()) {
      setError('Please enter your name to join.');
      return;
    }

    try {
      setJoining(true);
      setError('');
      
      const savedSession = sessionStorage.getItem(`user_${roomId}`);
      let existingUserId = null;
      if (savedSession) {
        try {
          existingUserId = JSON.parse(savedSession).userId;
        } catch (e) {}
      }

      const data = await joinRoomApi(roomId, userName.trim(), existingUserId);

      if (data.success && data.roomId) {
        sessionStorage.setItem(`user_${roomId}`, JSON.stringify({
          userId: data.userId,
          name: data.userName
        }));

        navigate(`/room/${data.roomId}`);
      } else {
        setError(data.error || 'Failed to join room.');
      }
    } catch (err) {
      console.error('Join room error:', err);
      setError(err.response?.data?.error || 'Failed to join room. Please try again.');
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full bg-slate-800 border border-slate-700 rounded-xl shadow-xl p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-2">
          <Code2 className="w-6 h-6 text-indigo-400" />
          <h2 className="text-xl font-bold text-white">Join CodeRoom</h2>
        </div>
        <p className="text-xs text-slate-400 mb-6">
          You've been invited to a Code Room collaboration session.
        </p>

        {loading ? (
          <div className="py-8 text-center text-slate-400 text-sm">
            Verifying Room <span className="font-mono">{roomId}</span>...
          </div>
        ) : error ? (
          <div className="space-y-4">
            <div className="p-3 bg-red-950/60 border border-red-800 text-red-300 text-xs rounded flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => navigate('/')}
              className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium rounded transition-colors"
            >
              Return to Home
            </button>
          </div>
        ) : (
          <form onSubmit={handleJoin} className="space-y-4">
            <div className="p-3 bg-slate-900 border border-slate-700 rounded-lg">
              <div className="text-xs font-semibold text-slate-400">Room Name</div>
              <div className="text-sm font-semibold text-slate-100 mt-0.5">{roomDetails?.name}</div>
              <div className="text-xs font-mono text-indigo-400 mt-1">ID: {roomId}</div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                required
                autoFocus
                placeholder="Enter your name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm px-3.5 py-2 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={joining || !userName.trim()}
              className="w-full flex items-center justify-center gap-2 mt-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-lg shadow transition-colors disabled:opacity-50"
            >
              {joining ? (
                <span>Joining Room...</span>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Join Room</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
