import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from '../../context/NavigationContext';
import BookingModal from './BookingModal';

export default function MovieDetails() {
  const { movies, showtimes } = useAuth();
  const { params, goBack } = useNavigate();
  const [activeShowtime, setActiveShowtime] = useState(null);

  const movieId = params.id;
  const movie = movies.find(m => m.id === movieId);

  if (!movie) {
    return (
      <div className="text-center py-16 space-y-4">
        <p className="text-zinc-400 font-bold text-sm">Movie not found or catalog expired.</p>
        <button onClick={goBack} className="text-cinema-cyan hover:underline text-xs font-bold">&larr; Return to Lobby</button>
      </div>
    );
  }

  // Filter showtimes for this movie
  const movieShowtimes = showtimes.filter(st => st.movieId === movie.id);

  return (
    <div className="space-y-8 pb-10 text-left">
      
      {/* Back button */}
      <button
        onClick={goBack}
        className="flex items-center gap-1.5 text-zinc-400 hover:text-white text-xs font-bold transition-colors cursor-pointer"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
        </svg>
        <span>Back to Lobby</span>
      </button>

      {/* Main Details Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left: Poster */}
        <div className="md:col-span-1">
          <div className="rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl relative bg-zinc-950">
            <img
              src={movie.poster}
              alt={movie.title}
              className="w-full h-auto object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-cinema-black via-transparent to-transparent"></div>
          </div>
        </div>

        {/* Right: Info */}
        <div className="md:col-span-2 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-350 px-2 py-0.5 rounded font-extrabold uppercase">
                {movie.rating}
              </span>
              <span className="text-amber-400 font-extrabold text-xs">
                ★ {movie.score} IMDb
              </span>
              <span className="text-zinc-500 font-bold">•</span>
              <span className="text-zinc-400 text-xs font-bold">{movie.duration}</span>
            </div>
            
            <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tight leading-tight">
              {movie.title}
            </h1>
            
            <p className="text-cinema-cyan-light text-xs md:text-sm font-bold">
              {movie.genre}
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-zinc-400 font-bold uppercase tracking-wider text-[10px]">Synopsis</h2>
            <p className="text-zinc-300 text-xs md:text-sm font-medium leading-relaxed">
              {movie.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-900 text-xs font-semibold">
            <div>
              <span className="text-zinc-500 uppercase text-[9px] block mb-1">Director</span>
              <span className="text-zinc-200">Denis Villeneuve</span>
            </div>
            <div>
              <span className="text-zinc-500 uppercase text-[9px] block mb-1">Starring Cast</span>
              <span className="text-zinc-200 truncate block">Timothée Chalamet, Zendaya</span>
            </div>
          </div>
        </div>

      </div>

      {/* Showtimes Selection Grid */}
      <div className="glass-panel p-6 rounded-3xl border-zinc-800/80 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-1.5 h-6 bg-cinema-cyan rounded-full"></span>
            Select Date & Showtime
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">Tickets start at just $11. Select a slot to choose seats.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {movieShowtimes.length > 0 ? (
            movieShowtimes.map(st => (
              <div 
                key={st.id}
                onClick={() => setActiveShowtime(st)}
                className="bg-zinc-950/60 border border-zinc-900 hover:border-cinema-cyan/40 hover:bg-zinc-900/40 p-4 rounded-2xl flex justify-between items-center transition-all cursor-pointer group"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-white group-hover:text-cinema-cyan-light transition-colors">{st.time}</span>
                    <span className="text-zinc-700 font-bold">•</span>
                    <span className="text-[10px] text-zinc-400 font-bold">{st.date}</span>
                  </div>
                  <span className="text-[10px] text-zinc-500 block mt-1">{st.screen}</span>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-extrabold text-white block">${st.price}</span>
                  <span className="text-[9px] text-cinema-cyan font-bold block mt-0.5 uppercase tracking-wider">Book Now</span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-8 text-center text-zinc-500 text-xs font-semibold">
              No showtimes scheduled for this film. Check back later!
            </div>
          )}
        </div>
      </div>

      {/* Booking Seat Modal Trigger */}
      {activeShowtime && (
        <BookingModal
          showtime={activeShowtime}
          movie={movie}
          onClose={() => setActiveShowtime(null)}
        />
      )}

    </div>
  );
}
