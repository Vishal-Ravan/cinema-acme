import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function BookingHistory() {
  const { bookings, currentUser } = useAuth();

  // Filter bookings for current logged in user
  const userBookings = bookings.filter(b => b.userEmail.toLowerCase() === currentUser.email.toLowerCase());

  // Helper to render a mock QR code SVG (using nice block grids)
  const renderMockQRCode = (code) => {
    return (
      <svg className="w-16 h-16 text-white" viewBox="0 0 100 100" fill="currentColor">
        {/* Border anchors */}
        <rect x="0" y="0" width="30" height="30" />
        <rect x="5" y="5" width="20" height="20" fill="#18181f" />
        <rect x="10" y="10" width="10" height="10" />

        <rect x="70" y="0" width="30" height="30" />
        <rect x="75" y="5" width="20" height="20" fill="#18181f" />
        <rect x="80" y="10" width="10" height="10" />

        <rect x="0" y="70" width="30" height="30" />
        <rect x="5" y="75" width="20" height="20" fill="#18181f" />
        <rect x="10" y="80" width="10" height="10" />

        {/* Center random blocks */}
        <rect x="40" y="10" width="10" height="20" />
        <rect x="55" y="5" width="10" height="10" />
        <rect x="45" y="35" width="20" height="10" />
        <rect x="15" y="45" width="10" height="15" />
        <rect x="35" y="50" width="15" height="10" />
        <rect x="55" y="45" width="10" height="20" />
        <rect x="75" y="45" width="15" height="10" />
        
        <rect x="40" y="70" width="15" height="15" />
        <rect x="60" y="75" width="10" height="10" />
        <rect x="75" y="80" width="20" height="10" />
        <rect x="85" y="65" width="10" height="10" />
      </svg>
    );
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto text-left">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <span className="w-1.5 h-6 bg-cinema-cyan rounded-full"></span>
          My Tickets Vault
        </h1>
        <p className="text-zinc-400 text-xs mt-1">Review your tickets history and present barcodes at admittance gates.</p>
      </div>

      {/* Ticket List */}
      <div className="space-y-4">
        {userBookings.map((b, idx) => (
          <div 
            key={idx} 
            className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4 relative overflow-hidden group hover:border-zinc-800 transition-all duration-300 border-zinc-900"
          >
            {/* Admittance watermark or icon glow */}
            <div className={`absolute top-[-20%] right-[-5%] w-36 h-36 rounded-full blur-[60px] pointer-events-none opacity-20 transition-all
              ${b.status === 'Checked-In' ? 'bg-rose-500' : 'bg-cinema-cyan'}`}
            ></div>

            {/* Left Content */}
            <div className="flex-1 space-y-4 w-full text-left">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] px-2 py-0.5 rounded border font-bold uppercase ${
                    b.status === 'Checked-In'
                      ? 'bg-rose-950/80 text-rose-300 border-rose-800/40'
                      : 'bg-emerald-950/85 text-emerald-300 border-emerald-800/40 animate-pulse'
                  }`}>
                    {b.status}
                  </span>
                  <span className="text-zinc-600 font-bold text-xs">•</span>
                  <span className="text-[10px] text-zinc-500 font-mono font-semibold">{b.id}</span>
                </div>
                <h3 className="text-base font-black text-zinc-100 group-hover:text-white mt-1 uppercase tracking-tight">{b.movieTitle}</h3>
                <p className="text-xs text-cinema-cyan-light font-bold mt-0.5">{b.screen}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold text-zinc-400">
                <div>
                  <span className="text-[9px] uppercase text-zinc-500 block font-bold">Date</span>
                  <span className="text-zinc-200">{b.date}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase text-zinc-500 block font-bold">Showtime</span>
                  <span className="text-zinc-200">{b.time}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase text-zinc-500 block font-bold">Seats</span>
                  <span className="text-white font-extrabold tracking-wide">{b.seats.join(', ')}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase text-zinc-500 block font-bold">Total Cost</span>
                  <span className="text-emerald-400 font-bold">${b.totalPaid} USD</span>
                </div>
              </div>
            </div>

            {/* Right: Custom QR Code Layout */}
            <div className="shrink-0 bg-zinc-950 border border-zinc-850 p-4 rounded-xl flex flex-col items-center justify-center relative w-28 md:w-32 hover:border-zinc-800 transition-colors">
              {renderMockQRCode(b.id)}
              <span className="text-[8px] font-mono tracking-widest text-zinc-500 mt-2">{b.id.split('-')[1]}-{b.id.split('-')[2]}</span>
              
              {/* Checked In watermark stamp */}
              {b.status === 'Checked-In' && (
                <div className="absolute inset-0 bg-zinc-950/80 rounded-xl flex items-center justify-center">
                  <span className="border-2 border-rose-500 text-rose-500 font-black text-[9px] uppercase tracking-widest px-2.5 py-1 rotate-12 rounded-lg bg-zinc-950/90 shadow-md shadow-rose-950/50">
                    Admitted
                  </span>
                </div>
              )}
            </div>

          </div>
        ))}

        {userBookings.length === 0 && (
          <div className="glass-panel p-10 rounded-2xl text-center text-zinc-500 text-xs font-bold space-y-2 border-zinc-900">
            <svg className="w-10 h-10 text-zinc-700 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
            <h3 className="font-bold text-zinc-400 text-sm">No ticket bookings recorded</h3>
            <p className="text-zinc-550 max-w-xs mx-auto mt-1 leading-normal font-medium">
              Go to the Movie Lobby and select a film to reserve your seats and receive entry codes!
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
