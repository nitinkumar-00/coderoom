import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, AlertCircle, Code2 } from 'lucide-react';
import { getRoomApi, joinRoomApi } from '../services/api';

export default function JoinRoom() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  
  const [roomDetails, setRoomDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  // Fetch room details
  useEffect(() => {
    const fetchRoom = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getRoomApi(roomId);
        if (data.success && data.room) {
          setRoomDetails(data.room);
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

  // Auto-join if user is authenticated
  const handleJoin = async () => {
    if (!user) {
      navigate(`/login?redirect=/join/${roomId}`, { replace: true });
      return;
    }

    try {
      setJoining(true);
      setError('');
      
      const userId = user.id || user.userId;
      const data = await joinRoomApi(roomId, user.name, userId);

      if (data.success && data.roomId) {
        sessionStorage.setItem(`user_${data.roomId}`, JSON.stringify({
          userId: data.userId || userId,
          name: user.name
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

  // If user is unauthenticated, show compulsory Login / Signup Gate
  if (!authLoading && !user) {
    return (
      <div className="min-h-screen bg-[#1e1e1e] text-slate-100 flex flex-col justify-center items-center p-4 select-none">
        <div className="max-w-sm w-full bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 shadow-xl text-center space-y-4">
          <div className="flex justify-center text-emerald-400">
            <Code2 className="w-8 h-8" />
          </div>
          <h2 className="text-base font-bold text-white">Login Required</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            You were invited to Code Room <span className="font-mono text-emerald-400">{roomId}</span>. Please log in or sign up to join the workspace.
          </p>

          <div className="space-y-2 pt-2">
            <Link
              to={`/login?redirect=/join/${roomId}`}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Log In to Join Room</span>
            </Link>

            <Link
              to={`/signup?redirect=/join/${roomId}`}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-[#1e1e1e] border border-[#3c3c3c] hover:bg-[#2d2d2d] text-slate-200 font-semibold text-xs rounded transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Sign Up New Account</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#1e1e1e] text-slate-100 flex items-center justify-center p-4">
        <div className="text-xs text-slate-400">Verifying session...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1e1e1e] text-slate-100 flex flex-col justify-center items-center p-4 select-none">
      <div className="max-w-sm w-full bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 shadow-xl">
        <h2 className="text-base font-bold text-white mb-1">Join Workspace</h2>
        <p className="text-xs text-slate-400 mb-5">
          Joining as <span className="font-semibold text-emerald-400">{user.name}</span>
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
          <div className="space-y-4">
            <div className="p-3 bg-[#1e1e1e] border border-[#3c3c3c] rounded">
              <div className="text-[11px] font-semibold text-slate-400">Room Name</div>
              <div className="text-xs font-semibold text-slate-100 mt-0.5">{roomDetails?.name}</div>
              <div className="text-[11px] font-mono text-emerald-400 mt-0.5">ID: {roomId}</div>
            </div>

            <button
              onClick={handleJoin}
              disabled={joining}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded transition-colors disabled:opacity-50"
            >
              {joining ? (
                <span>Entering Room...</span>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Enter Code Room</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
