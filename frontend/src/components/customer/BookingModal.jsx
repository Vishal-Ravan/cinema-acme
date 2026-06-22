import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from '../../context/NavigationContext';
import { useToast } from '../../context/ToastContext';

export default function BookingModal({ showtime, movie, onClose }) {
  const { currentUser, bookings, addBooking } = useAuth();
  const { navigate } = useNavigate();
  const { showToast } = useToast();
  const [selectedSeats, setSelectedSeats] = useState([]);

  // Seat Configuration: Rows A-F, Columns 1-10 (60 seats total)
  const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
  const columns = Array.from({ length: 10 }, (_, i) => i + 1);

  // Find all booked seats for this showtime in bookings list
  const getBookedSeats = () => {
    // Filter bookings matching this showtime details
    const showtimeBookings = bookings.filter(b => 
      b.movieTitle.toLowerCase() === movie.title.toLowerCase() &&
      b.screen.toLowerCase() === showtime.screen.toLowerCase() &&
      b.date.toLowerCase() === showtime.date.toLowerCase() &&
      b.time.toLowerCase() === showtime.time.toLowerCase() &&
      b.status !== 'Cancelled'
    );

    // Collect all seats
    const booked = [];
    showtimeBookings.forEach(b => booked.push(...b.seats));
    return booked;
  };

  const bookedSeats = getBookedSeats();

  const handleSeatClick = (seatCode) => {
    if (bookedSeats.includes(seatCode)) return;

    if (selectedSeats.includes(seatCode)) {
      setSelectedSeats(prev => prev.filter(s => s !== seatCode));
    } else {
      setSelectedSeats(prev => [...prev, seatCode]);
    }
  };

  const handleConfirm = () => {
    if (selectedSeats.length === 0) return;

    const totalPaid = selectedSeats.length * showtime.price;

    const bookingData = {
      userEmail: currentUser.email,
      movieTitle: movie.title,
      screen: showtime.screen,
      date: showtime.date,
      time: showtime.time,
      seats: selectedSeats,
      totalPaid: totalPaid
    };

    addBooking(bookingData);
    
    showToast(`Booking Confirmed! Seats: ${selectedSeats.join(', ')}`, 'success');
    onClose();
    navigate('bookings');
  };

  const ticketCost = selectedSeats.length * showtime.price;
  const pointsEarned = Math.round(ticketCost * 10);

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in text-left">
      <div className="w-full max-w-2xl bg-zinc-900 rounded-3xl border border-zinc-800 shadow-2xl p-6 md:p-8 space-y-6 max-h-[90vh] overflow-y-auto relative">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-zinc-400 hover:text-white p-1 rounded-lg border border-zinc-850 hover:bg-zinc-800"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Showtime details header */}
        <div className="pb-4 border-b border-zinc-850">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="bg-cinema-cyan/15 border border-cinema-cyan/30 text-cinema-cyan-light text-[9px] font-black uppercase px-2 py-0.5 rounded">
              Standard Ticket
            </span>
            <span className="text-zinc-500 font-bold text-xs">•</span>
            <span className="text-[10px] text-zinc-400 font-bold">{showtime.date} • {showtime.time}</span>
          </div>
          <h2 className="text-xl font-bold text-white uppercase">{movie.title}</h2>
          <p className="text-xs text-zinc-500 mt-0.5">{showtime.screen}</p>
        </div>

        {/* Screen layout design */}
        <div className="flex flex-col items-center py-2">
          <div className="w-full max-w-sm text-center mb-8">
            <div className="w-full h-2 bg-gradient-to-b from-cinema-cyan/40 to-transparent rounded-t-full border-t border-cinema-cyan/50 shadow-[0_-5px_15px_rgba(6,182,212,0.1)]"></div>
            <div className="text-[9px] text-cinema-cyan/50 font-bold tracking-widest mt-1.5">SCREEN FRONT</div>
          </div>

          {/* Seating matrix */}
          <div className="grid gap-2 mb-6 overflow-x-auto w-full max-w-md select-none justify-center">
            {rows.map(row => (
              <div key={row} className="flex gap-1.5 items-center justify-center">
                <span className="text-[9px] font-bold text-zinc-650 w-3">{row}</span>
                {columns.map(col => {
                  const code = `${row}${col}`;
                  const isBooked = bookedSeats.includes(code);
                  const isSelected = selectedSeats.includes(code);

                  return (
                    <button
                      key={code}
                      onClick={() => handleSeatClick(code)}
                      disabled={isBooked}
                      className={`w-6.5 h-6.5 rounded-md text-[8px] font-extrabold flex items-center justify-center border transition-all cursor-pointer
                        ${isBooked
                          ? 'bg-zinc-950 border-zinc-950 text-zinc-800 cursor-not-allowed shadow-inner'
                          : isSelected
                          ? 'bg-cinema-cyan border-cinema-cyan-light text-zinc-950 shadow-[0_0_8px_rgba(6,182,212,0.35)] font-black'
                          : 'bg-zinc-900 border-zinc-850 hover:border-cinema-cyan/30 text-zinc-400 hover:text-white'
                        }`}
                      title={isBooked ? `Seat ${code} (Reserved)` : `Seat ${code}`}
                    >
                      {isBooked ? '×' : col}
                    </button>
                  );
                })}
                <span className="text-[9px] font-bold text-zinc-650 w-3 text-right">{row}</span>
              </div>
            ))}
          </div>

          {/* Legends */}
          <div className="flex gap-5 text-[9px] font-bold uppercase tracking-wider text-zinc-550 border-t border-zinc-900 pt-4 w-full justify-center">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-zinc-900 border border-zinc-850"></span>
              <span>Available</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-cinema-cyan border border-cinema-cyan-light shadow-[0_0_8px_rgba(6,182,212,0.3)]"></span>
              <span>Selected</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-zinc-950 border border-zinc-950 text-zinc-800 flex items-center justify-center text-xs">×</span>
              <span>Sold Out</span>
            </div>
          </div>
        </div>

        {/* Pricing Summary */}
        <div className="border-t border-zinc-850 pt-4 flex flex-col sm:flex-row gap-4 justify-between items-end">
          
          <div className="text-xs font-semibold text-zinc-400 space-y-1 text-left w-full sm:w-auto">
            <div className="flex justify-between sm:justify-start sm:gap-6">
              <span>Selected Seats:</span>
              <span className="text-zinc-150 font-bold">
                {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}
              </span>
            </div>
            <div className="flex justify-between sm:justify-start sm:gap-6">
              <span>Loyalty Points:</span>
              <span className="text-cinema-cyan-light font-bold">
                {selectedSeats.length > 0 ? `+${pointsEarned} Points` : '0 points'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-right shrink-0 w-full sm:w-auto justify-between sm:justify-end">
            <div>
              <span className="text-zinc-500 text-[10px] font-bold uppercase block">Total Cost</span>
              <span className="text-xl font-black text-white block">${ticketCost} USD</span>
            </div>
            <button
              onClick={handleConfirm}
              disabled={selectedSeats.length === 0}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-cinema-cyan to-cinema-cyan-light hover:from-cinema-cyan-light hover:to-cyan-200 text-zinc-950 font-black text-xs uppercase tracking-wider transition-all hover:scale-102 cursor-pointer shadow-lg shadow-cinema-cyan/25 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Purchase Tickets
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
