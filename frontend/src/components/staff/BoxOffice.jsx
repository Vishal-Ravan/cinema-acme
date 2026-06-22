import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function BoxOffice() {
  const { movies, showtimes, bookings, addBooking } = useAuth();
  const { showToast } = useToast();

  const [selectedShowtimeId, setSelectedShowtimeId] = useState('');
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [customerEmail, setCustomerEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [bookingSuccessReceipt, setBookingSuccessReceipt] = useState(null);

  // Seat Configuration: Rows A-F, Columns 1-10 (60 seats total)
  const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
  const columns = Array.from({ length: 10 }, (_, i) => i + 1);

  const selectedShowtime = showtimes.find(s => s.id === selectedShowtimeId);
  const selectedMovie = selectedShowtime ? movies.find(m => m.id === selectedShowtime.movieId) : null;

  // Find all booked seats for this showtime in bookings list
  const getBookedSeats = () => {
    if (!selectedShowtime || !selectedMovie) return [];
    
    // Filter bookings matching this showtime details
    const showtimeBookings = bookings.filter(b => 
      b.movieTitle.toLowerCase() === selectedMovie.title.toLowerCase() &&
      b.screen.toLowerCase() === selectedShowtime.screen.toLowerCase() &&
      b.date.toLowerCase() === selectedShowtime.date.toLowerCase() &&
      b.time.toLowerCase() === selectedShowtime.time.toLowerCase() &&
      b.status !== 'Cancelled'
    );

    // Collect all seats
    const booked = [];
    showtimeBookings.forEach(b => booked.push(...b.seats));
    return booked;
  };

  const bookedSeats = getBookedSeats();

  const handleSeatClick = (seatCode) => {
    if (bookedSeats.includes(seatCode)) return; // Can't select already booked seat

    if (selectedSeats.includes(seatCode)) {
      setSelectedSeats(prev => prev.filter(s => s !== seatCode));
    } else {
      setSelectedSeats(prev => [...prev, seatCode]);
    }
  };

  const handleBookTickets = (e) => {
    e.preventDefault();
    if (!selectedShowtime || !selectedMovie) {
      showToast('Select a valid showtime first', 'error');
      return;
    }

    if (selectedSeats.length === 0) {
      showToast('Please select at least one seat', 'error');
      return;
    }

    const emailToUse = customerEmail.trim() || 'cashier.walkin@acme.com';
    const totalCost = selectedSeats.length * selectedShowtime.price;

    const bookingData = {
      userEmail: emailToUse,
      movieTitle: selectedMovie.title,
      screen: selectedShowtime.screen,
      date: selectedShowtime.date,
      time: selectedShowtime.time,
      seats: selectedSeats,
      totalPaid: totalCost
    };

    const newBooking = addBooking(bookingData);
    setBookingSuccessReceipt(newBooking);
    showToast(`Tickets sold! Total: $${totalCost}`, 'success');
    
    // Clear selection
    setSelectedSeats([]);
  };

  const closeReceiptModal = () => {
    setBookingSuccessReceipt(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <span className="w-1.5 h-6 bg-cinema-cyan rounded-full"></span>
          Box Office Console
        </h1>
        <p className="text-zinc-400 text-xs mt-1">In-person ticket sales terminal.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Showtime Select & Details */}
        <div className="lg:col-span-4 space-y-4">
          
          <div className="glass-panel p-5 rounded-2xl border-zinc-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Select Screening</h2>
            
            <div className="text-xs font-semibold space-y-3">
              <div>
                <label className="block text-zinc-400 mb-1.5 uppercase text-[9px] tracking-widest">Active Showtime</label>
                <select
                  value={selectedShowtimeId}
                  onChange={(e) => {
                    setSelectedShowtimeId(e.target.value);
                    setSelectedSeats([]); // reset seats
                  }}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-cinema-cyan text-white text-xs"
                >
                  <option value="">-- Choose Showtime Slot --</option>
                  {showtimes.map(st => {
                    const m = movies.find(movie => movie.id === st.movieId);
                    if (!m) return null;
                    return (
                      <option key={st.id} value={st.id}>
                        {m.title} • {st.date} • {st.time} ({st.screen.split(' ')[0]})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </div>

          {selectedShowtime && selectedMovie && (
            <div className="glass-panel p-5 rounded-2xl border-zinc-800 space-y-4 animate-fade-in">
              <div className="flex gap-3">
                <img
                  src={selectedMovie.poster}
                  alt={selectedMovie.title}
                  className="w-16 h-22 object-cover rounded-lg border border-zinc-800"
                />
                <div>
                  <h3 className="text-sm font-bold text-white">{selectedMovie.title}</h3>
                  <p className="text-[10px] text-zinc-500 font-bold mt-0.5">{selectedMovie.genre}</p>
                  <span className="inline-block mt-2 bg-zinc-900 border border-zinc-800 text-[10px] text-cinema-cyan-light font-bold px-2 py-0.5 rounded">
                    {selectedShowtime.screen}
                  </span>
                </div>
              </div>

              <div className="border-t border-zinc-900 pt-3 space-y-2 text-xs font-semibold text-zinc-400">
                <div className="flex justify-between">
                  <span>Showtime:</span>
                  <span className="text-zinc-200">{selectedShowtime.date} • {selectedShowtime.time}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ticket Price:</span>
                  <span className="text-white font-bold">${selectedShowtime.price} USD</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Interactive Seat Grid Map */}
        <div className="lg:col-span-8">
          {selectedShowtime ? (
            <div className="glass-panel p-6 rounded-2xl border-zinc-800 flex flex-col items-center">
              
              {/* Screen Graphic */}
              <div className="w-full max-w-md text-center mb-10">
                <div className="text-[9px] uppercase tracking-widest text-zinc-500 font-bold mb-2">FRONT OF THEATER</div>
                <div className="w-full h-2.5 bg-gradient-to-b from-cinema-cyan/40 to-transparent rounded-t-full border-t border-cinema-cyan/50 shadow-[0_-5px_15px_rgba(6,182,212,0.15)]"></div>
                <div className="text-[10px] text-cinema-cyan/60 font-semibold mt-1">PROJECTION SCREEN</div>
              </div>

              {/* Seat Selection Matrix */}
              <div className="grid gap-2.5 mb-8 overflow-x-auto w-full max-w-lg select-none px-4">
                {rows.map(row => (
                  <div key={row} className="flex gap-2 justify-center items-center">
                    <span className="text-[10px] font-bold text-zinc-600 w-4">{row}</span>
                    {columns.map(col => {
                      const code = `${row}${col}`;
                      const isBooked = bookedSeats.includes(code);
                      const isSelected = selectedSeats.includes(code);
                      
                      return (
                        <button
                          key={code}
                          onClick={() => handleSeatClick(code)}
                          disabled={isBooked}
                          className={`w-7 h-7 rounded-lg text-[9px] font-extrabold flex items-center justify-center border transition-all cursor-pointer
                            ${isBooked
                              ? 'bg-zinc-950 border-zinc-900 text-zinc-700 cursor-not-allowed shadow-inner'
                              : isSelected
                              ? 'bg-cinema-cyan border-cinema-cyan-light text-zinc-950 shadow-[0_0_10px_rgba(6,182,212,0.4)] font-black'
                              : 'bg-zinc-900 border-zinc-800 hover:border-cinema-cyan/40 text-zinc-400 hover:text-white'
                            }`}
                          title={isBooked ? `Seat ${code} (Booked)` : `Seat ${code}`}
                        >
                          {isBooked ? '×' : col}
                        </button>
                      );
                    })}
                    <span className="text-[10px] font-bold text-zinc-600 w-4 text-right">{row}</span>
                  </div>
                ))}
              </div>

              {/* Legends */}
              <div className="flex gap-6 text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-8 border-t border-zinc-900 pt-4 w-full justify-center">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-zinc-900 border border-zinc-800"></span>
                  <span>Available</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-cinema-cyan border border-cinema-cyan-light shadow-[0_0_8px_rgba(6,182,212,0.3)]"></span>
                  <span>Selected</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-zinc-950 border border-zinc-900 text-zinc-700 flex items-center justify-center text-xs">×</span>
                  <span>Sold Out</span>
                </div>
              </div>

              {/* Checkout details bar */}
              <div className="w-full border-t border-zinc-900 pt-4">
                <form onSubmit={handleBookTickets} className="flex flex-col md:flex-row gap-4 items-end justify-between">
                  <div className="w-full md:max-w-sm text-xs font-semibold text-left space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-zinc-500 uppercase text-[9px] mb-1.5 tracking-wider">Customer Email (Optional)</label>
                        <input
                          type="email"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="walkin.client@gmail.com"
                          className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-cinema-cyan text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-zinc-500 uppercase text-[9px] mb-1.5 tracking-wider">Payment Method</label>
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-2 py-2 text-xs focus:outline-none focus:border-cinema-cyan text-white"
                        >
                          <option value="Cash">Cash Sale</option>
                          <option value="Card">Credit Card</option>
                          <option value="Loyalty">Loyalty Redm.</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 text-right shrink-0">
                    <div>
                      <span className="text-zinc-500 text-[10px] uppercase font-bold block">Selected seats: {selectedSeats.length || 0}</span>
                      <span className="text-2xl font-black text-white block">
                        ${selectedSeats.length * selectedShowtime.price} USD
                      </span>
                    </div>
                    <button
                      type="submit"
                      disabled={selectedSeats.length === 0}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-cinema-cyan to-cinema-cyan-light text-zinc-950 font-black text-xs uppercase tracking-wider transition-all hover:scale-102 cursor-pointer shadow-lg shadow-cinema-cyan/15 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Process Sale
                    </button>
                  </div>
                </form>
              </div>

            </div>
          ) : (
            <div className="glass-panel p-12 rounded-2xl border-zinc-800 flex flex-col items-center justify-center text-center text-zinc-500">
              <svg className="w-12 h-12 text-zinc-700 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
              <h3 className="font-bold text-white text-sm">No screening selected</h3>
              <p className="text-xs max-w-xs mt-1 text-zinc-500">
                Choose a showtime from the left panel to load the interactive seating grid and start checkout.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Ticket Success Receipt Modal */}
      {bookingSuccessReceipt && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm bg-white text-zinc-900 rounded-3xl overflow-hidden shadow-2xl p-6 relative border border-zinc-300 font-sans">
            
            {/* Ticket receipt designs */}
            <div className="text-center pb-4 border-b border-dashed border-zinc-300">
              <h2 className="font-black text-xl tracking-wider text-black">ACME BOX OFFICE</h2>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Physical Counter Receipt</p>
            </div>

            {/* Content info */}
            <div className="py-5 space-y-3.5 text-xs text-zinc-700">
              <div>
                <span className="text-[9px] uppercase tracking-wider text-zinc-400 block font-bold">Movie Film</span>
                <span className="font-extrabold text-base text-black">{bookingSuccessReceipt.movieTitle}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-zinc-400 block font-bold">Theater Screen</span>
                  <span className="font-bold text-zinc-900">{bookingSuccessReceipt.screen.split(' ')[0]}</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-zinc-400 block font-bold">Showtime Slot</span>
                  <span className="font-bold text-zinc-900">{bookingSuccessReceipt.date} • {bookingSuccessReceipt.time}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-zinc-400 block font-bold">Assigned Seats</span>
                  <span className="font-extrabold text-black tracking-wide">
                    {bookingSuccessReceipt.seats.join(', ')}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-zinc-400 block font-bold">Total Paid</span>
                  <span className="font-extrabold text-emerald-600">${bookingSuccessReceipt.totalPaid} ({paymentMethod})</span>
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-100">
                <div className="flex justify-between">
                  <span className="text-[9px] uppercase font-bold text-zinc-400">Receipt Code:</span>
                  <span className="text-[10px] font-mono font-bold text-black">{bookingSuccessReceipt.id}</span>
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-[9px] uppercase font-bold text-zinc-400">Customer Acc:</span>
                  <span className="text-[10px] text-zinc-650 truncate max-w-[150px] font-bold">{bookingSuccessReceipt.userEmail}</span>
                </div>
              </div>
            </div>

            {/* Fake Barcode SVG */}
            <div className="flex flex-col items-center justify-center pt-2 border-t border-dashed border-zinc-300">
              <svg className="w-48 h-10 text-zinc-800" fill="currentColor" viewBox="0 0 100 20">
                <rect x="2" width="2" height="20" />
                <rect x="6" width="1" height="20" />
                <rect x="9" width="3" height="20" />
                <rect x="14" width="1" height="20" />
                <rect x="17" width="2" height="20" />
                <rect x="21" width="1" height="20" />
                <rect x="24" width="3" height="20" />
                <rect x="29" width="1" height="20" />
                <rect x="32" width="2" height="20" />
                <rect x="36" width="3" height="20" />
                <rect x="41" width="1" height="20" />
                <rect x="44" width="2" height="20" />
                <rect x="48" width="1" height="20" />
                <rect x="51" width="3" height="20" />
                <rect x="56" width="2" height="20" />
                <rect x="60" width="1" height="20" />
                <rect x="63" width="3" height="20" />
                <rect x="68" width="1" height="20" />
                <rect x="71" width="2" height="20" />
                <rect x="75" width="1" height="20" />
                <rect x="78" width="3" height="20" />
                <rect x="83" width="2" height="20" />
                <rect x="87" width="1" height="20" />
                <rect x="90" width="3" height="20" />
                <rect x="95" width="1" height="20" />
              </svg>
              <span className="text-[8px] font-mono tracking-widest text-zinc-500 mt-1">{bookingSuccessReceipt.id}</span>
            </div>

            {/* Print trigger button */}
            <div className="mt-6 flex gap-2">
              <button
                onClick={closeReceiptModal}
                className="w-full text-center py-2.5 rounded-xl border border-zinc-300 hover:bg-zinc-50 font-bold text-xs text-zinc-650 transition-colors cursor-pointer"
              >
                Close Receipt
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="w-full text-center py-2.5 rounded-xl bg-black text-white hover:bg-zinc-800 font-bold text-xs transition-colors flex justify-center items-center gap-1.5 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                <span>Print Ticket</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
