import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function MovieManager() {
  const { movies, addMovie, updateMovie, deleteMovie } = useAuth();
  const { showToast } = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);

  // Form State
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [duration, setDuration] = useState('');
  const [rating, setRating] = useState('PG-13');
  const [score, setScore] = useState('7.5');
  const [description, setDescription] = useState('');
  const [poster, setPoster] = useState('');
  const [status, setStatus] = useState('Active');
  const [featured, setFeatured] = useState(false);

  const resetForm = () => {
    setTitle('');
    setGenre('');
    setDuration('');
    setRating('PG-13');
    setScore('7.5');
    setDescription('');
    setPoster('');
    setStatus('Active');
    setFeatured(false);
    setEditingMovie(null);
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (movie) => {
    setEditingMovie(movie);
    setTitle(movie.title);
    setGenre(movie.genre);
    setDuration(movie.duration);
    setRating(movie.rating);
    setScore(movie.score);
    setDescription(movie.description);
    setPoster(movie.poster);
    setStatus(movie.status);
    setFeatured(movie.featured || false);
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !genre || !duration || !description) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    const movieData = {
      title,
      genre,
      duration,
      rating,
      score,
      description,
      poster: poster || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&q=80', // Default cinema background
      status,
      featured
    };

    if (editingMovie) {
      updateMovie(editingMovie.id, movieData);
      showToast(`Updated movie: ${title}`, 'success');
    } else {
      addMovie(movieData);
      showToast(`Added movie: ${title}`, 'success');
    }

    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = (id, movieTitle) => {
    if (window.confirm(`Are you sure you want to delete "${movieTitle}"? This will also remove its associated showtimes.`)) {
      deleteMovie(id);
      showToast(`Deleted movie: ${movieTitle}`, 'info');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <span className="w-1.5 h-6 bg-cinema-cyan rounded-full"></span>
            Movies Catalog
          </h1>
          <p className="text-zinc-400 text-xs mt-1">Add, update, or remove movies from the lobby catalog.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="bg-cinema-cyan hover:bg-cinema-cyan-light text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-1.5 shadow-lg shadow-cinema-cyan/20 transition-all cursor-pointer"
        >
          <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span>Add New Movie</span>
        </button>
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {movies.map(movie => (
          <div key={movie.id} className="glass-panel rounded-2xl overflow-hidden flex flex-col group hover:border-zinc-700/80 transition-all duration-300">
            {/* Poster container */}
            <div className="h-52 relative overflow-hidden bg-zinc-950">
              <img
                src={movie.poster}
                alt={movie.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-cinema-gray via-transparent to-transparent"></div>
              
              {/* Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                <span className="bg-zinc-900/90 border border-zinc-700/60 text-[10px] font-bold text-white px-2 py-0.5 rounded-md">
                  {movie.rating}
                </span>
                {movie.featured && (
                  <span className="bg-amber-500 text-zinc-950 text-[9px] font-extrabold px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                    Featured
                  </span>
                )}
              </div>

              <div className="absolute top-3 right-3">
                <span className={`text-[10px] px-2 py-0.5 rounded-md border font-extrabold uppercase ${
                  movie.status === 'Active'
                    ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800/40'
                    : 'bg-zinc-900/85 text-zinc-400 border-zinc-800'
                }`}>
                  {movie.status}
                </span>
              </div>

              <div className="absolute bottom-3 left-3 flex items-center gap-1">
                <span className="text-amber-400">★</span>
                <span className="text-xs font-bold text-white">{movie.score}</span>
              </div>
            </div>

            {/* Info contents */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="font-extrabold text-sm text-zinc-100 group-hover:text-white line-clamp-1">{movie.title}</h3>
                <p className="text-[10px] text-zinc-500 font-bold mt-0.5">{movie.genre} • {movie.duration}</p>
                <p className="text-xs text-zinc-400 line-clamp-3 mt-2 font-medium">{movie.description}</p>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-900">
                <button
                  onClick={() => handleOpenEditModal(movie)}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] font-bold hover:bg-zinc-850 hover:text-white text-zinc-300 transition-all cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(movie.id, movie.title)}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-[11px] font-bold hover:bg-rose-950/20 hover:border-rose-500/30 text-zinc-400 hover:text-rose-400 transition-all cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg bg-zinc-900 rounded-3xl border border-zinc-800 shadow-2xl p-6 md:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-800">
              <h2 className="text-xl font-bold text-white">
                {editingMovie ? `Edit Movie: ${editingMovie.title}` : 'Add New Movie'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg border border-zinc-850 hover:bg-zinc-800"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[10px]">Movie Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Interstellar"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[10px]">Genre *</label>
                  <input
                    type="text"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    placeholder="e.g. Sci-Fi / Drama"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[10px]">Duration *</label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g. 148 min"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[10px]">Rating Code</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white"
                  >
                    <option value="G">G</option>
                    <option value="PG">PG</option>
                    <option value="PG-13">PG-13</option>
                    <option value="R">R</option>
                    <option value="NC-17">NC-17</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[10px]">IMDb Rating (Score)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="10"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[10px]">Poster Image URL</label>
                <input
                  type="text"
                  value={poster}
                  onChange={(e) => setPoster(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1.5 uppercase tracking-wider text-[10px]">Synopsis / Description *</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                  placeholder="Summarize the movie plot..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-sm focus:outline-none focus:border-cinema-cyan text-white font-medium resize-none"
                  required
                ></textarea>
              </div>

              <div className="flex items-center gap-6 py-2">
                <label className="flex items-center gap-2 text-zinc-300 font-bold text-sm cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4 rounded border-zinc-800 text-cinema-cyan focus:ring-cinema-cyan bg-zinc-950"
                  />
                  <span>Feature in Banner Lobby</span>
                </label>

                <div className="flex items-center gap-3">
                  <span className="text-zinc-400 text-sm font-bold">Catalog Status:</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStatus('Active')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer
                        ${status === 'Active'
                          ? 'bg-emerald-950 border-emerald-500/50 text-emerald-300'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-300'
                        }`}
                    >
                      Active
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus('Inactive')}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer
                        ${status === 'Inactive'
                          ? 'bg-zinc-800/80 border-zinc-700 text-zinc-300'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-300'
                        }`}
                    >
                      Inactive
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-850 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-cinema-cyan hover:bg-cinema-cyan-light text-white font-bold transition-all shadow-lg shadow-cinema-cyan/20 cursor-pointer"
                >
                  {editingMovie ? 'Save Changes' : 'Create Movie'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
