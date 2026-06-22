import React, { useState } from 'react';
import Navbar from './Navbar';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from '../../context/NavigationContext';
import { useToast } from '../../context/ToastContext';

export default function DashboardLayout({ children }) {
  const { currentUser, login } = useAuth();
  const { navigate } = useNavigate();
  const { showToast } = useToast();
  const [devPanelOpen, setDevPanelOpen] = useState(false);

  if (!currentUser) return <>{children}</>;

  const handleDevRoleSwitch = async (email, password, roleName) => {
    const res = await login(email, password);
    if (res.success) {
      showToast(`Switched workspace to ${res.user.name} (${roleName})`, 'info');
      if (res.user.role === 'admin') navigate('admin-dashboard');
      else if (res.user.role === 'tl') navigate('tl-dashboard');
      else navigate('ops-dashboard');
    } else {
      showToast(res.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-700 flex flex-col relative pb-16">
      
      <Navbar />

      <main className="flex-1 relative z-10 p-4 md:p-8 max-w-7xl w-full mx-auto animate-fade-in">
        {children}
      </main>

      {/* Developer Role Switcher Panel */}
      <div className="fixed bottom-4 right-4 z-100 flex flex-col items-end">
        {devPanelOpen ? (
          <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-2xl w-64 mb-2 animate-slide-in text-left">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">Audit Role Switcher</span>
              <button 
                onClick={() => setDevPanelOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-2">
              <button
                onClick={() => handleDevRoleSwitch('admin@acme.com', 'admin123', 'Admin')}
                className={`w-full text-left text-xs font-semibold p-2.5 rounded-xl border flex items-center justify-between transition-colors cursor-pointer
                  ${currentUser.role === 'admin'
                    ? 'bg-slate-900 border-slate-700 text-white font-black'
                    : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
                  }`}
              >
                <span>Admin</span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-900"></span>
              </button>
              <button
                onClick={() => handleDevRoleSwitch('ops@acme.com', 'ops123', 'Operations')}
                className={`w-full text-left text-xs font-semibold p-2.5 rounded-xl border flex items-center justify-between transition-colors cursor-pointer
                  ${currentUser.role === 'operation'
                    ? 'bg-blue-50 border-blue-200 text-cinema-blue font-black'
                    : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
                  }`}
              >
                <span>Operation</span>
                <span className="w-1.5 h-1.5 rounded-full bg-cinema-blue"></span>
              </button>
              <button
                onClick={() => handleDevRoleSwitch('tl@acme.com', 'tl123', 'Team Lead')}
                className={`w-full text-left text-xs font-semibold p-2.5 rounded-xl border flex items-center justify-between transition-colors cursor-pointer
                  ${currentUser.role === 'tl'
                    ? 'bg-yellow-50 border-cinema-yellow/40 text-cinema-yellow-dark font-black'
                    : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
                  }`}
              >
                <span>Team Lead</span>
                <span className="w-1.5 h-1.5 rounded-full bg-cinema-yellow"></span>
              </button>
            </div>
            <p className="text-[9px] text-slate-400 mt-3 text-center font-medium">
              Click to jump between Media Planner and compliance queue.
            </p>
          </div>
        ) : null}

        <button
          onClick={() => setDevPanelOpen(!devPanelOpen)}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-cinema-blue text-xs font-extrabold text-slate-500 hover:text-slate-800 shadow-lg transition-all cursor-pointer"
        >
          <svg className="w-4 h-4 text-cinema-blue animate-spin-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          </svg>
          <span>Workspace Switcher</span>
        </button>
      </div>

    </div>
  );
}
