import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, ArrowLeft } from 'lucide-react';

export default function Signup() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signup } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchParams = new URLSearchParams(location.search);
  const redirectTarget = searchParams.get('redirect') || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await signup(name.trim(), email.trim(), password);
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      console.error('Signup submit error:', err);
      setError(err.message || 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1e1e1e] text-slate-100 flex flex-col justify-center items-center p-4 select-none">
      <div className="max-w-sm w-full bg-[#252526] border border-[#3c3c3c] rounded-lg p-6 shadow-xl">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 mb-4 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </button>

        <h2 className="text-base font-bold text-white mb-1">Create Account</h2>
        <p className="text-xs text-slate-400 mb-5">
          Sign up to collaborate in real-time CodeRooms.
        </p>

        {error && (
          <div className="mb-4 p-2.5 bg-red-950/60 border border-red-800 text-red-300 text-xs rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="e.g. Nitin Kumar"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] text-slate-200 text-xs px-3 py-2 rounded focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] text-slate-200 text-xs px-3 py-2 rounded focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="Create a password (min. 4 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#1e1e1e] border border-[#3c3c3c] text-slate-200 text-xs px-3 py-2 rounded focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-1.5 mt-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded transition-colors disabled:opacity-50"
          >
            {loading ? (
              <span>Signing up...</span>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Create Account</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-slate-400 border-t border-[#3c3c3c] pt-4">
          Already have an account?{' '}
          <Link
            to={`/login${location.search}`}
            className="text-emerald-400 hover:underline font-semibold"
          >
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
}
