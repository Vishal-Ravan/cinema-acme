import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ShowtimeManager() {
  const { movies, showtimes, addShowtime, deleteShowtime } = useAuth();
  const { showToast } = useToast();

  const [selectedMovieId, setSelectedMovieId] = useState('');
  const [screen, setScreen] = useState('Screen 1 (IMAX Laser)');
  const [time, setTime] = useState('7:00 PM');
  const [price, setPrice] = useState(15);
  const [date, setDate] = useState('Today');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedMovieId) {
      showToast('Please select a movie', 'error');
      return;
    }

    const movie = movies.find(m => m.id === selectedMovieId);
    if (!movie) return;

    const data = {
      movieId: selectedMovieId,
      screen,
      time,
      price: Number(price),
      date
    };

    addShowtime(data);
    showToast(`Scheduled showtime for "${movie.title}" at ${time} on ${screen}`, 'success');
    setSelectedMovieId('');
  };

  const handleDelete = (id, movieTitle, time) => {
    if (window.confirm(`Are you sure you want to cancel the showtime for "${movieTitle}" at ${time}?`)) {
      deleteShowtime(id);
      showToast(`Cancelled showtime at ${time}`, 'info');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <span className="w-1.5 h-6 bg-cinema-cyan rounded-full"></span>
          Showtimes Scheduler
        </h1>
        <p className="text-zinc-400 text-xs mt-1">Assign movies to screens and schedule time slots.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Creation Form */}
        <div className="glass-panel p-6 rounded-2xl border-zinc-800/80 h-fit space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2 pb-2 border-b border-zinc-850">
            <svg className="w-5 h-5 text-cinema-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Schedule Slot
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
            <div>
              <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[10px]">Select Movie *</label>
              <select
                value={selectedMovieId}
                onChange={(e) => setSelectedMovieId(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white"
                required
              >
                <option value="">-- Choose a movie --</option>
                {movies.filter(m => m.status === 'Active').map(m => (
                  <option key={m.id} value={m.id}>{m.title} ({m.duration})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[10px]">Cinema Screen *</label>
              <select
                value={screen}
                onChange={(e) => setScreen(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white"
              >
                <option value="Screen 1 (IMAX Laser)">Screen 1 (IMAX Laser)</option>
                <option value="Screen 2 (Dolby Cinema)">Screen 2 (Dolby Cinema)</option>
                <option value="Screen 3 (Standard 3D)">Screen 3 (Standard 3D)</option>
                <option value="Screen 4 (Standard VIP)">Screen 4 (Standard VIP)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[10px]">Date Slot</label>
                <select
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white"
                >
                  <option value="Today">Today</option>
                  <option value="Tomorrow">Tomorrow</option>
                  <option value="Friday">Friday</option>
                  <option value="Saturday">Saturday</option>
                </select>
              </div>
              <div>
                <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[10px]">Showtime Slot</label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white"
                >
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:30 AM">11:30 AM</option>
                  <option value="1:00 PM">1:00 PM</option>
                  <option value="2:30 PM">2:30 PM</option>
                  <option value="4:00 PM">4:00 PM</option>
                  <option value="5:30 PM">5:30 PM</option>
                  <option value="7:00 PM">7:00 PM</option>
                  <option value="8:30 PM">8:30 PM</option>
                  <option value="10:00 PM">10:00 PM</option>
                  <option value="11:30 PM">11:30 PM</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[10px]">Ticket Price ($ USD) *</label>
              <input
                type="number"
                min="5"
                max="50"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-cinema-cyan hover:bg-cinema-cyan-light text-white font-bold py-3 px-4 rounded-xl text-sm transition-all shadow-lg shadow-cinema-cyan/20 cursor-pointer mt-2"
            >
              Add Showtime
            </button>
          </form>
        </div>

        {/* Existing Showtimes List */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border-zinc-800/80">
          <h2 className="text-base font-bold text-white mb-4">Scheduled Listings ({showtimes.length})</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 font-bold uppercase text-[9px] tracking-wider">
                  <th className="pb-3 pl-2">Movie</th>
                  <th className="pb-3">Screen</th>
                  <th className="pb-3">Slot</th>
                  <th className="pb-3 text-center">Ticket Cost</th>
                  <th className="pb-3 text-right pr-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900/60">
                {showtimes.map(st => {
                  const movieObj = movies.find(m => m.id === st.movieId);
                  const titleStr = movieObj ? movieObj.title : 'Deleted Movie';
                  
                  return (
                    <tr key={st.id} className="hover:bg-zinc-900/40 text-xs">
                      <td className="py-3.5 pl-2">
                        <span className="font-bold text-zinc-100 block">{titleStr}</span>
                        {movieObj && <span className="text-[10px] text-zinc-500">{movieObj.genre}</span>}
                      </td>
                      <td className="py-3.5">
                        <span className="font-semibold text-zinc-300 block">{st.screen}</span>
                      </td>
                      <td className="py-3.5">
                        <span className="bg-zinc-850 px-2.5 py-1 rounded-lg text-cinema-cyan-light border border-zinc-800 font-bold text-[10px]">
                          {st.date} • {st.time}
                        </span>
                      </td>
                      <td className="py-3.5 text-center font-bold text-white">
                        ${st.price}
                      </td>
                      <td className="py-3.5 text-right pr-2">
                        <button
                          onClick={() => handleDelete(st.id, titleStr, st.time)}
                          className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-rose-500/30 hover:bg-rose-950/20 text-zinc-500 hover:text-rose-400 transition-all cursor-pointer"
                          title="Cancel Slot"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {showtimes.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-zinc-500 text-xs font-semibold">
                      No showtimes scheduled.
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
