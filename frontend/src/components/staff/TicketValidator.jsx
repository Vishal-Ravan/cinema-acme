import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function TicketValidator() {
  const { bookings, validateTicket } = useAuth();
  const { showToast } = useToast();

  const [ticketId, setTicketId] = useState('');
  const [searchedTicket, setSearchedTicket] = useState(null);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!ticketId.trim()) return;

    const ticket = bookings.find(b => b.id.toLowerCase() === ticketId.trim().toLowerCase());
    if (ticket) {
      setSearchedTicket(ticket);
    } else {
      setSearchedTicket(null);
      showToast('No ticket found matching that code', 'error');
    }
  };

  const handleValidate = () => {
    if (!searchedTicket) return;

    const res = validateTicket(searchedTicket.id);
    if (res.success) {
      showToast('Ticket validated successfully! Grant admission.', 'success');
      // Refresh local searchedTicket representation
      setSearchedTicket(prev => ({ ...prev, status: 'Checked-In' }));
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleClear = () => {
    setTicketId('');
    setSearchedTicket(null);
  };

  // Find recently checked-in tickets (today's checked-in logs)
  const checkedInList = bookings.filter(b => b.status === 'Checked-In');

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <span className="w-1.5 h-6 bg-cinema-cyan rounded-full"></span>
          Ticket Admittance Validator
        </h1>
        <p className="text-zinc-400 text-xs mt-1">Audit ticket barcode codes, verify details, and check attendees in.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Search Panel */}
        <div className="glass-panel p-6 rounded-2xl border-zinc-800 space-y-4 h-fit">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">Lookup Barcode ID</h2>
          
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={ticketId}
              onChange={(e) => setTicketId(e.target.value)}
              placeholder="e.g. ACME-9482-TX"
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white font-mono placeholder-zinc-700"
            />
            <button
              type="submit"
              className="bg-cinema-cyan hover:bg-cinema-cyan-light text-zinc-950 px-4 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>

          {searchedTicket && (
            <div className="bg-zinc-950/80 p-4 rounded-xl border border-zinc-850 space-y-4 animate-fade-in">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono font-bold text-zinc-500 block">{searchedTicket.id}</span>
                  <span className="text-xs font-black text-white block mt-0.5">{searchedTicket.movieTitle}</span>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border uppercase ${
                  searchedTicket.status === 'Checked-In'
                    ? 'bg-rose-950/80 text-rose-400 border-rose-800/40'
                    : 'bg-emerald-950/80 text-emerald-300 border-emerald-800/40 animate-pulse'
                }`}>
                  {searchedTicket.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px] font-semibold text-zinc-400">
                <div>
                  <span className="text-[9px] uppercase text-zinc-500 block font-bold">Screen</span>
                  <span className="text-zinc-200">{searchedTicket.screen}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase text-zinc-500 block font-bold">Date & Time</span>
                  <span className="text-zinc-200">{searchedTicket.date} • {searchedTicket.time}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase text-zinc-500 block font-bold">Assigned Seats</span>
                  <span className="text-white font-bold">{searchedTicket.seats.join(', ')}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase text-zinc-500 block font-bold">Customer Profile</span>
                  <span className="text-zinc-300 truncate block max-w-[120px]">{searchedTicket.userEmail}</span>
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-zinc-900">
                <button
                  type="button"
                  onClick={handleClear}
                  className="w-1/3 py-2 border border-zinc-850 hover:bg-zinc-850 text-[10px] font-bold text-zinc-400 rounded-xl transition-all cursor-pointer"
                >
                  Clear
                </button>
                {searchedTicket.status === 'Confirmed' ? (
                  <button
                    type="button"
                    onClick={handleValidate}
                    className="w-2/3 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
                  >
                    Admit Attendee
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-2/3 py-2 bg-zinc-850 text-zinc-600 text-[10px] font-bold rounded-xl cursor-not-allowed border border-zinc-800"
                  >
                    Checked-In Already
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Checked-In Audit list */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border-zinc-800/80">
          <h2 className="text-base font-bold text-white mb-4">Checked-In Audience Logs ({checkedInList.length})</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 font-bold uppercase text-[9px] tracking-wider">
                  <th className="pb-3 pl-2">Ticket ID</th>
                  <th className="pb-3">Attendee</th>
                  <th className="pb-3">Screening Film</th>
                  <th className="pb-3">Seats</th>
                  <th className="pb-3 text-right pr-2">Logs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {checkedInList.map(st => (
                  <tr key={st.id} className="hover:bg-zinc-900/40 text-xs">
                    <td className="py-3 pl-2 font-mono font-bold text-zinc-400">{st.id}</td>
                    <td className="py-3">
                      <span className="font-semibold text-zinc-200 block truncate max-w-[130px]">{st.userEmail}</span>
                    </td>
                    <td className="py-3">
                      <span className="font-bold text-white block">{st.movieTitle}</span>
                      <span className="text-[10px] text-zinc-500 font-medium">{st.screen.split(' ')[0]} • {st.time}</span>
                    </td>
                    <td className="py-3">
                      <span className="bg-zinc-800 border border-zinc-700 px-1.5 py-0.5 rounded text-[10px] text-zinc-300 font-bold">
                        {st.seats.join(', ')}
                      </span>
                    </td>
                    <td className="py-3 text-right pr-2 text-zinc-500 font-bold text-[10px]">
                      Admitted
                    </td>
                  </tr>
                ))}

                {checkedInList.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-zinc-500 text-xs font-semibold">
                      No attendees checked in yet today.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
