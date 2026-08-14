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
    <div className="min-h-screen bg-[#1e1e1e] text-slate-100 flex flex-col justify-center items-center p-4">
      <div className="max-w-sm w-full bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-1">
          <Code2 className="w-5 h-5 text-slate-300" />
          <h2 className="text-base font-bold text-white">Join Workspace</h2>
        </div>
        <p className="text-xs text-slate-400 mb-5">
          You've been invited to join a Code Room workspace session.
        </p>

        {loading ? (
          <div className="py-6 text-center text-slate-400 text-xs">
            Verifying Room <span className="font-mono">{roomId}</span>...
          </div>
        ) : error ? (
          <div className="space-y-3">
            <div className="p-2.5 bg-red-950/60 border border-red-800 text-red-300 text-xs rounded flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => navigate('/')}
              className="w-full py-2 bg-[#3c3c3c] hover:bg-[#474747] text-slate-200 text-xs font-medium rounded transition-colors"
            >
              Return to Home
            </button>
          </div>
        ) : (
          <form onSubmit={handleJoin} className="space-y-3.5">
            <div className="p-2.5 bg-[#1e1e1e] border border-[#3c3c3c] rounded">
              <div className="text-[11px] font-semibold text-slate-400">Room Name</div>
              <div className="text-xs font-semibold text-slate-100 mt-0.5">{roomDetails?.name}</div>
              <div className="text-[11px] font-mono text-slate-400 mt-0.5">ID: {roomId}</div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Your Name
              </label>
              <input
                type="text"
                required
                autoFocus
                placeholder="Enter your name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-[#1e1e1e] border border-[#3c3c3c] text-slate-200 text-xs px-3 py-2 rounded focus:outline-none focus:border-slate-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={joining || !userName.trim()}
              className="w-full flex items-center justify-center gap-1.5 mt-5 py-2 bg-[#007acc] hover:bg-[#0062a3] text-white font-medium text-xs rounded transition-colors disabled:opacity-50"
            >
              {joining ? (
                <span>Joining...</span>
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
