import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from '../../context/NavigationContext';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { navigate } = useNavigate();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name || !email || !password || !confirmPassword) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const res = register(name, email, password);
      setIsLoading(false);
      if (res.success) {
        showToast('Registration successful! Welcome to Cinema Acme.', 'success');
        navigate('lobby');
      } else {
        showToast(res.message, 'error');
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-cinema-black text-white flex flex-col justify-center items-center relative overflow-hidden px-4">
      {/* Background Neon Glow Circles */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-cinema-cyan/10 blur-[120px] animate-pulse-slow"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cinema-purple/10 blur-[120px] animate-pulse-slow"></div>

      <div className="w-full max-w-md z-10">
        {/* Logo */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
            CINEMA ACME
          </h1>
          <p className="text-zinc-400 text-sm mt-1">Create your movie booking account</p>
        </div>

        {/* Register Card */}
        <div className="glass-panel rounded-3xl p-8 shadow-2xl relative border-zinc-800">
          <h2 className="text-xl font-bold mb-6 text-zinc-100 flex items-center gap-2">
            <span className="w-1.5 h-6 bg-cinema-purple rounded-full"></span>
            Register Account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-purple focus:ring-2 focus:ring-cinema-purple/20 transition-all duration-200 placeholder-zinc-600 text-white"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-purple focus:ring-2 focus:ring-cinema-purple/20 transition-all duration-200 placeholder-zinc-600 text-white"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-purple focus:ring-2 focus:ring-cinema-purple/20 transition-all duration-200 placeholder-zinc-600 text-white"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-2">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full bg-zinc-950/80 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-purple focus:ring-2 focus:ring-cinema-purple/20 transition-all duration-200 placeholder-zinc-600 text-white"
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-cinema-purple to-cinema-magenta hover:from-purple-500 hover:to-pink-500 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-all duration-300 shadow-lg shadow-cinema-purple/25 flex items-center justify-center gap-2 mt-4 cursor-pointer"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Create Account</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <span className="text-zinc-500 text-xs">Already have an account? </span>
            <button
              onClick={() => navigate('login')}
              className="text-cinema-purple hover:text-purple-400 font-bold text-xs transition-colors"
            >
              Sign In Instead
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
