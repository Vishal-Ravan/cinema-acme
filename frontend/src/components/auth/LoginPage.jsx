import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from '../../context/NavigationContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { navigate } = useNavigate();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    setIsLoading(true);
    const res = await login(email, password);
    setIsLoading(false);
    if (res.success) {
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      if (res.user.role === 'admin') navigate('admin-dashboard');
      else if (res.user.role === 'tl') navigate('tl-dashboard');
      else navigate('ops-dashboard');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleQuickLogin = async (demoEmail, demoPassword) => {
    setIsLoading(true);
    const res = await login(demoEmail, demoPassword);
    setIsLoading(false);
    if (res.success) {
      showToast(`Logged in as B2B ${res.user.role.toUpperCase()}: ${res.user.name}`, 'success');
      if (res.user.role === 'admin') navigate('admin-dashboard');
      else if (res.user.role === 'tl') navigate('tl-dashboard');
      else navigate('ops-dashboard');
    } else {
      showToast(res.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-center items-center relative overflow-hidden px-4">
      {/* Background Soft Blue & Yellow Glow circles */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-100/40 blur-[100px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-yellow-100/30 blur-[100px]"></div>

      <div className="w-full max-w-md z-10 animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-white border border-slate-200 shadow-md mb-4 text-cinema-blue">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
            </svg>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">
            ACME <span className="text-cinema-blue">AD PLANNER</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">Enterprise Cinema Campaign proposal & billing console</p>
        </div>

        {/* Login Panel */}
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-200 text-left space-y-6">
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <span className="w-1.5 h-6 bg-cinema-blue rounded-full"></span>
            Sign In to Account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Use a registered backend account"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cinema-blue focus:ring-2 focus:ring-blue-100 transition-all text-slate-800 font-medium"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cinema-blue focus:ring-2 focus:ring-blue-100 pr-10 text-slate-800 font-medium"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 transition-colors"
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-cinema-blue hover:bg-cinema-blue-dark text-white font-bold py-3.5 px-4 rounded-xl text-xs uppercase tracking-widest transition-all shadow-md shadow-blue-500/15 cursor-pointer flex items-center justify-center gap-1.5 mt-4 disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Quick Logins for B2B portal */}
        <div className="mt-8">
          <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest text-center mb-3">
            Quick Workspace Access
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => handleQuickLogin('admin@acme.com', 'admin123')}
              className="bg-white border border-slate-200 hover:border-slate-900 hover:bg-slate-50 p-3.5 rounded-2xl text-left transition-all cursor-pointer group shadow-sm"
            >
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-900"></span>
                <span className="text-xs font-bold text-slate-800 group-hover:text-slate-900">Admin</span>
              </div>
              <span className="text-[10px] text-slate-400 block font-semibold leading-normal">Manage all backend campaigns.</span>
            </button>

            <button
              onClick={() => handleQuickLogin('ops@acme.com', 'ops123')}
              className="bg-white border border-slate-200 hover:border-cinema-blue hover:bg-blue-50/10 p-3.5 rounded-2xl text-left transition-all cursor-pointer group shadow-sm"
            >
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cinema-blue"></span>
                <span className="text-xs font-bold text-slate-800 group-hover:text-cinema-blue">Operation</span>
              </div>
              <span className="text-[10px] text-slate-400 block font-semibold leading-normal">Requires this account in MongoDB.</span>
            </button>

            <button
              onClick={() => handleQuickLogin('tl@acme.com', 'tl123')}
              className="bg-white border border-slate-200 hover:border-cinema-yellow hover:bg-yellow-50/10 p-3.5 rounded-2xl text-left transition-all cursor-pointer group shadow-sm"
            >
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cinema-yellow"></span>
                <span className="text-xs font-bold text-slate-800 group-hover:text-cinema-yellow-dark">Admin TL</span>
              </div>
              <span className="text-[10px] text-slate-400 block font-semibold leading-normal">Requires this account in MongoDB.</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
