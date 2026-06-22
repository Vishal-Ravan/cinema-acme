import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from '../../context/NavigationContext';
import { useToast } from '../../context/ToastContext';

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const { currentPath, navigate } = useNavigate();
  const { showToast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!currentUser) return null;

  const handleLogout = () => {
    logout();
    showToast('Logged out successfully from planner system', 'info');
    navigate('login');
  };

  const getRoleBadgeColor = () => {
    switch (currentUser.role) {
      case 'admin':
        return 'bg-slate-900 text-white border-slate-700';
      case 'tl':
        return 'bg-yellow-50 text-cinema-yellow-dark border-cinema-yellow';
      case 'operation':
      default:
        return 'bg-blue-50 text-cinema-blue border-blue-200';
    }
  };

  const getRoleLabel = () => {
    switch (currentUser.role) {
      case 'admin':
        return 'Admin';
      case 'tl':
        return 'Team Lead';
      case 'operation':
      default:
        return 'Operation';
    }
  };

  const getHomePath = () => {
    if (currentUser.role === 'admin') return 'admin-dashboard';
    if (currentUser.role === 'tl') return 'tl-dashboard';
    return 'ops-dashboard';
  };

  // Define navigation based on roles
  const getNavLinks = () => {
    if (currentUser.role === 'admin') {
      return [
        { label: 'Admin Overview', path: 'admin-dashboard', icon: 'M3 13.125C3 12.504 3.504 12 4.125 12h4.5c.621 0 1.125.504 1.125 1.125v6.75C9.75 20.496 9.246 21 8.625 21h-4.5A1.125 1.125 0 013 19.875v-6.75zM14.25 4.125C14.25 3.504 14.754 3 15.375 3h4.5C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125V4.125zM3 4.125C3 3.504 3.504 3 4.125 3h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013 8.625v-4.5z' },
        { label: 'Approvals Queue', path: 'tl-dashboard', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
        { label: 'Campaign Console', path: 'ops-dashboard', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z' }
      ];
    }

    if (currentUser.role === 'tl') {
      return [
        { label: 'Approvals Queue', path: 'tl-dashboard', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' }
      ];
    } else {
      return [
        { label: 'Campaign Console', path: 'ops-dashboard', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z' },
        { label: 'Ad Planner Form', path: 'campaign-creator', icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6' }
      ];
    }
  };

  const navLinks = getNavLinks();

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 px-4 md:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => navigate(getHomePath())}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="p-2 rounded-xl bg-blue-50 border border-blue-100 shadow-sm group-hover:border-cinema-blue/40 transition-colors">
            <svg className="w-5 h-5 text-cinema-blue" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
            </svg>
          </div>
          <span className="font-black text-lg tracking-wider text-slate-800">
            ACME <span className="text-cinema-blue font-black">PLANNER</span>
          </span>
        </div>

        {/* Desktop Menu Links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(link => {
            const isActive = currentPath === link.path;
            return (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold tracking-wide uppercase transition-all duration-200 cursor-pointer
                  ${isActive 
                    ? 'bg-blue-50 text-cinema-blue border border-blue-100/60 font-black' 
                    : 'text-slate-500 hover:text-slate-850 hover:bg-slate-50'
                  }`}
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d={link.icon} />
                </svg>
                <span>{link.label}</span>
              </button>
            );
          })}
        </div>

        {/* User Card Info & Logout */}
        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-2xl">
            <div className="text-right">
              <span className="text-xs font-extrabold text-slate-800 block">{currentUser.name}</span>
              <span className="text-[9px] text-slate-400 font-semibold block">{currentUser.email}</span>
            </div>
            
            <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-black uppercase border ${getRoleBadgeColor()}`}>
              {getRoleLabel()}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-300 text-slate-400 hover:text-rose-600 transition-all duration-200 cursor-pointer"
            title="Log Out"
          >
            <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>

        {/* Mobile menu toggle */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-3 p-4 bg-white rounded-2xl border border-slate-200 space-y-4 animate-fade-in text-left">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <p className="text-sm font-extrabold text-slate-850">{currentUser.name}</p>
              <p className="text-[10px] text-slate-400 font-semibold">{currentUser.email}</p>
            </div>
            <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-black uppercase border ${getRoleBadgeColor()}`}>
              {getRoleLabel()}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {navLinks.map(link => {
              const isActive = currentPath === link.path;
              return (
                <button
                  key={link.path}
                  onClick={() => {
                    navigate(link.path);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs uppercase tracking-wider text-left transition-colors font-bold
                    ${isActive 
                      ? 'bg-blue-50 text-cinema-blue font-black' 
                      : 'text-slate-500 hover:text-slate-850'
                    }`}
                >
                  <svg className="w-5 h-5 text-cinema-blue shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d={link.icon} />
                  </svg>
                  <span>{link.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              handleLogout();
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 text-rose-600 bg-rose-50 hover:bg-rose-100/60 transition-colors text-xs font-bold uppercase tracking-wider"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Log Out</span>
          </button>
        </div>
      )}
    </nav>
  );
}
