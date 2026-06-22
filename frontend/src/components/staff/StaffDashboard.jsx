import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from '../../context/NavigationContext';

export default function StaffDashboard() {
  const { showtimes, movies, bookings } = useAuth();
  const { navigate } = useNavigate();

  // Find today's showtimes
  const todaysShowtimes = showtimes.filter(s => s.date === 'Today');
  
  // Calculate today's sales
  const todayBookings = bookings.filter(b => b.date === 'Today');
  const todaySales = todayBookings.reduce((sum, b) => sum + (b.totalPaid || 0), 0);
  const pendingCheckins = todayBookings.filter(b => b.status === 'Confirmed').length;
  const checkedInCount = todayBookings.filter(b => b.status === 'Checked-In').length;

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <span className="w-2.5 h-8 bg-cinema-cyan rounded-full"></span>
            Staff Terminal
          </h1>
          <p className="text-zinc-400 text-sm mt-1">Acme Ticket Sales & Audience Validation Console</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('box-office')}
            className="px-4 py-2.5 rounded-xl bg-cinema-cyan hover:bg-cinema-cyan-light text-white text-xs font-bold transition-colors shadow-lg shadow-cinema-cyan/20 cursor-pointer"
          >
            Sell Ticket (Box Office)
          </button>
          <button
            onClick={() => navigate('validator')}
            className="px-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-900 hover:border-cinema-cyan/40 text-xs font-bold text-zinc-300 hover:text-white transition-colors cursor-pointer"
          >
            Validate Tickets
          </button>
        </div>
      </div>

      {/* Stats Counter */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Stat 1 */}
        <div className="glass-panel p-5 rounded-2xl border-zinc-800">
          <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider block">Today's Box Office Sales</span>
          <span className="text-2xl font-black text-white mt-1 block">${todaySales}</span>
          <span className="text-[10px] text-zinc-400 block mt-1">From cashier terminal bookings</span>
        </div>

        {/* Stat 2 */}
        <div className="glass-panel p-5 rounded-2xl border-zinc-800">
          <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider block">Pending Entrance Check-ins</span>
          <span className="text-2xl font-black text-cinema-cyan-light mt-1 block">{pendingCheckins}</span>
          <span className="text-[10px] text-zinc-400 block mt-1">Confirmed tickets awaiting validation</span>
        </div>

        {/* Stat 3 */}
        <div className="glass-panel p-5 rounded-2xl border-zinc-800">
          <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider block">Checked In / Admitted</span>
          <span className="text-2xl font-black text-emerald-400 mt-1 block">{checkedInCount} Attendees</span>
          <span className="text-[10px] text-zinc-400 block mt-1">Successfully scanned and checked-in</span>
        </div>

      </div>

      {/* Screen Timelines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Timeline View */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border-zinc-800/80">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-lg font-bold text-white">Daily Showtime Timeline</h2>
              <p className="text-xs text-zinc-500">Timeline sequence of today's cinema screenings</p>
            </div>
            <span className="text-xs font-bold bg-zinc-950 border border-zinc-850 px-2.5 py-1 rounded-xl text-cinema-cyan">
              Today
            </span>
          </div>

          <div className="space-y-6">
            {todaysShowtimes.length > 0 ? (
              todaysShowtimes.map(st => {
                const movie = movies.find(m => m.id === st.movieId);
                const titleStr = movie ? movie.title : 'Unknown Film';
                const durStr = movie ? movie.duration : '';
                const genreStr = movie ? movie.genre : '';

                // Calculate booked seats count for this showtime
                const bookingsForThisShowtime = todayBookings.filter(b => b.movieTitle === titleStr && b.time === st.time && b.screen === st.screen);
                const bookedSeatsCount = bookingsForThisShowtime.reduce((sum, b) => sum + b.seats.length, 0);
                const occupancyPercentage = Math.round((bookedSeatsCount / 60) * 100); // Assume 60 max seats per room

                return (
                  <div key={st.id} className="flex gap-4 border-l-2 border-zinc-800 pl-4 relative hover:border-cinema-cyan/50 transition-colors">
                    {/* Bullet marker */}
                    <div className="w-3.5 h-3.5 rounded-full bg-cinema-cyan border-4 border-cinema-black absolute left-[-8.5px] top-1 text-glow-cyan animate-pulse"></div>
                    
                    <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-zinc-900/40 p-4 rounded-2xl border border-zinc-900">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-cinema-cyan-light">{st.time}</span>
                          <span className="text-zinc-600 text-xs font-bold">•</span>
                          <span className="text-zinc-400 font-bold text-xs">{st.screen}</span>
                        </div>
                        <h3 className="text-sm font-extrabold text-white mt-1">{titleStr}</h3>
                        <p className="text-[10px] text-zinc-500 font-bold mt-0.5">{genreStr} • {durStr}</p>
                      </div>

                      {/* Ticket Fill Level */}
                      <div className="w-full md:w-48 space-y-1">
                        <div className="flex justify-between items-center text-[10px] font-bold">
                          <span className="text-zinc-500">Theater Occupancy</span>
                          <span className="text-zinc-350">{bookedSeatsCount}/60 seats ({occupancyPercentage}%)</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-950 border border-zinc-850 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-cinema-cyan to-cinema-cyan-light rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(occupancyPercentage, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-zinc-500 text-xs font-bold">
                No active showtimes scheduled for today.
              </div>
            )}
          </div>
        </div>

        {/* Quick Validation / Check-in Quick links */}
        <div className="glass-panel p-6 rounded-2xl border-zinc-800/80 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white">Admittance Actions</h2>
            <p className="text-xs text-zinc-500">Cashier tasks and validation</p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => navigate('box-office')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-cinema-cyan/40 hover:bg-zinc-850 transition-all text-left cursor-pointer group"
            >
              <div>
                <span className="text-xs font-extrabold text-white group-hover:text-cinema-cyan-light transition-colors block">
                  Sell Tickets
                </span>
                <span className="text-[10px] text-zinc-500 font-bold block mt-0.5">
                  Select seat map, print receipt
                </span>
              </div>
              <svg className="w-5 h-5 text-zinc-500 group-hover:text-cinema-cyan-light transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </button>

            <button
              onClick={() => navigate('validator')}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-cinema-purple/40 hover:bg-zinc-850 transition-all text-left cursor-pointer group"
            >
              <div>
                <span className="text-xs font-extrabold text-white group-hover:text-purple-300 transition-colors block">
                  Scan & Verify
                </span>
                <span className="text-[10px] text-zinc-500 font-bold block mt-0.5">
                  Input customer ticket ID
                </span>
              </div>
              <svg className="w-5 h-5 text-zinc-500 group-hover:text-purple-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
