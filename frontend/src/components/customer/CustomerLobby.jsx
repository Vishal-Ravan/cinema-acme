import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from '../../context/NavigationContext';

export default function CustomerLobby() {
  const { movies } = useAuth();
  const { navigate } = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [activeTab, setActiveTab] = useState('Now Showing');

  // Filter movies that are active
  const activeMovies = movies.filter(m => m.status === 'Active');

  // Filter by search query and genre tab
  const filteredMovies = activeMovies.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.genre.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesGenre = selectedGenre === 'All' || m.genre.toLowerCase().includes(selectedGenre.toLowerCase());
    
    // For demonstration, all movies in list are Now Showing, but we can simulate Coming Soon for one of them
    const matchesTab = activeTab === 'Now Showing' ? !m.title.includes('Dune') || m.featured : m.title.includes('Dune');
    
    return matchesSearch && matchesGenre;
  });

  const featuredMovie = activeMovies.find(m => m.featured) || activeMovies[0];

  const genres = ['All', 'Sci-Fi', 'Action', 'Drama', 'Adventure', 'Animation'];

  return (
    <div className="space-y-8 pb-10">
      
      {/* Featured Movie Hero Banner */}
      {featuredMovie && (
        <div className="w-full relative h-[360px] md:h-[420px] rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl group">
          {/* Background Poster Image */}
          <img
            src={featuredMovie.poster}
            alt={featuredMovie.title}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-101 transition-transform duration-700 opacity-60"
          />
          {/* Dark Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-cinema-black via-cinema-black/40 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-cinema-black via-cinema-black/40 to-transparent"></div>

          {/* Featured Contents */}
          <div className="absolute bottom-0 left-0 p-6 md:p-10 max-w-xl space-y-4 text-left z-10">
            <div className="flex items-center gap-2.5">
              <span className="bg-cinema-cyan/25 border border-cinema-cyan/50 text-cinema-cyan-light text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-md">
                Featured Film
              </span>
              <span className="text-amber-400 text-xs font-bold">★ {featuredMovie.score} Rating</span>
            </div>
            
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white uppercase text-glow-cyan leading-tight">
              {featuredMovie.title}
            </h1>
            
            <p className="text-zinc-300 text-xs md:text-sm font-medium line-clamp-3">
              {featuredMovie.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400 font-bold">
              <span>{featuredMovie.genre}</span>
              <span>•</span>
              <span>{featuredMovie.duration}</span>
              <span>•</span>
              <span className="border border-zinc-700 px-1.5 py-0.5 rounded text-[10px]">{featuredMovie.rating}</span>
            </div>

            <button
              onClick={() => navigate('movie-details', { id: featuredMovie.id })}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cinema-cyan to-cinema-purple hover:from-cinema-cyan-light hover:to-cinema-purple/90 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-cinema-cyan/20 hover:scale-102 cursor-pointer"
            >
              <span>Get Tickets</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Filter and Tab Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-900 pb-5">
        {/* Navigation Tabs */}
        <div className="flex gap-1 bg-zinc-950 p-1 rounded-2xl border border-zinc-850 self-start">
          <button
            onClick={() => setActiveTab('Now Showing')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer
              ${activeTab === 'Now Showing'
                ? 'bg-zinc-800 text-white shadow-md'
                : 'text-zinc-500 hover:text-zinc-300'
              }`}
          >
            Now Showing
          </button>
          <button
            onClick={() => setActiveTab('Coming Soon')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer
              ${activeTab === 'Coming Soon'
                ? 'bg-zinc-800 text-white shadow-md'
                : 'text-zinc-500 hover:text-zinc-300'
              }`}
          >
            Coming Soon
          </button>
        </div>

        {/* Search & Genre Selector */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, genre..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-cinema-cyan text-white font-medium"
            />
          </div>
        </div>
      </div>

      {/* Genres Buttons Bar */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {genres.map(genre => (
          <button
            key={genre}
            onClick={() => setSelectedGenre(genre)}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-all shrink-0 cursor-pointer
              ${selectedGenre === genre
                ? 'bg-cinema-cyan/15 border-cinema-cyan text-cinema-cyan-light font-extrabold shadow-[0_0_10px_rgba(6,182,212,0.1)]'
                : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200'
              }`}
          >
            {genre}
          </button>
        ))}
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredMovies.map(movie => (
          <div 
            key={movie.id} 
            onClick={() => navigate('movie-details', { id: movie.id })}
            className="glass-panel rounded-2xl overflow-hidden flex flex-col group hover:border-zinc-700/80 hover:shadow-xl transition-all duration-300 cursor-pointer"
          >
            {/* Poster wrapper */}
            <div className="h-60 relative overflow-hidden bg-zinc-950">
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cinema-gray via-transparent to-transparent"></div>
              
              {/* IMDb rating badge */}
              <div className="absolute bottom-3 left-3 bg-zinc-900/90 border border-zinc-800/80 px-2 py-0.5 rounded-lg flex items-center gap-1">
                <span className="text-amber-400 text-xs">★</span>
                <span className="text-[10px] font-bold text-white">{movie.score}</span>
              </div>

              {/* Age rating badge */}
              <div className="absolute top-3 left-3">
                <span className="bg-zinc-950/90 border border-zinc-800/60 text-[9px] font-bold text-zinc-300 px-2 py-0.5 rounded-md uppercase">
                  {movie.rating}
                </span>
              </div>
            </div>

            {/* Movie details */}
            <div className="p-4 flex-1 flex flex-col justify-between text-left">
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm text-zinc-200 group-hover:text-white line-clamp-1">
                  {movie.title}
                </h3>
                <p className="text-[10px] text-zinc-500 font-bold">
                  {movie.genre}
                </p>
              </div>
              
              <div className="flex justify-between items-center pt-3 border-t border-zinc-900 mt-4 text-[10px] text-zinc-400 font-bold">
                <span>{movie.duration}</span>
                <span className="text-cinema-cyan group-hover:underline">Get Tickets &gt;</span>
              </div>
            </div>

          </div>
        ))}

        {filteredMovies.length === 0 && (
          <div className="col-span-full py-16 text-center text-zinc-550 font-bold text-xs flex flex-col items-center">
            <svg className="w-10 h-10 text-zinc-700 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>No movies match the selected filters.</span>
          </div>
        )}
      </div>

    </div>
  );
}
