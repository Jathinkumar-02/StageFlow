import React from "react";
import { Monitor, Armchair, CheckCircle2 } from "lucide-react";

const SeatSelector = ({ selectedSeat, onSelectSeat, seats = [], disabled = false }) => {
  if (!seats || seats.length === 0) {
    return (
      <div className="glass-card p-10 rounded-2xl max-w-xl mx-auto text-center space-y-3 border-slate-800">
        <Armchair className="w-12 h-12 text-slate-500 mx-auto" />
        <h3 className="text-base font-semibold text-slate-200">Seats are not available yet</h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Seat layout has not been generated for this event yet.
        </p>
      </div>
    );
  }

  let rowsMap = {};

  seats.forEach((seat) => {
    const rowLetter = seat.seatNumber ? seat.seatNumber.charAt(0) : "A";
    if (!rowsMap[rowLetter]) rowsMap[rowLetter] = [];
    rowsMap[rowLetter].push(seat);
  });

  const rowKeys = Object.keys(rowsMap).sort();

  const getSeatStyle = (seat) => {
    const isSelected = selectedSeat === seat.id;

    if (isSelected) {
      return "bg-indigo-600 text-white border-indigo-400 ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-950 scale-105 shadow-lg shadow-indigo-600/50 cursor-pointer";
    }

    switch (seat.status) {
      case "BOOKED":
        return "bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed opacity-60";
      case "HELD":
        return "bg-amber-500/20 text-amber-400 border-amber-500/40 cursor-not-allowed";
      case "AVAILABLE":
      default:
        return disabled
          ? "bg-slate-900 text-slate-400 border-slate-800 cursor-not-allowed"
          : "bg-slate-900 text-slate-200 border-slate-700 hover:border-indigo-500 hover:text-indigo-300 hover:bg-slate-800 cursor-pointer";
    }
  };

  const handleSeatClick = (seat) => {
    if (disabled || seat.status !== "AVAILABLE") return;
    if (selectedSeat === seat.id) {
      onSelectSeat(null);
    } else {
      onSelectSeat(seat.id);
    }
  };

  // Find selected seat object
  let selectedSeatObj = null;
  if (selectedSeat !== null && selectedSeat !== undefined) {
    if (seats && seats.length > 0) {
      selectedSeatObj = seats.find((s) => s.id === selectedSeat);
    }
    if (!selectedSeatObj) {
      selectedSeatObj = { id: selectedSeat, seatNumber: String(selectedSeat) };
    }
  }

  return (
    <div className="glass-card p-6 rounded-2xl max-w-xl mx-auto space-y-6">
      {/* Screen / Stage Indicator */}
      <div className="text-center space-y-2">
        <div className="relative w-full max-w-md mx-auto py-2 px-4 rounded-xl bg-gradient-to-b from-indigo-500/20 to-transparent border-t-2 border-indigo-500 shadow-inner flex items-center justify-center space-x-2">
          <Monitor className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-indigo-300 tracking-widest uppercase">
            SCREEN / STAGE
          </span>
        </div>
        <p className="text-xs text-slate-400">Select an available seat to proceed with booking</p>
      </div>

      {/* Seat Grid Layout */}
      <div className="space-y-3 max-w-md mx-auto py-4">
        {rowKeys.map((rowLetter) => (
          <div key={rowLetter} className="flex items-center justify-center space-x-3">
            <span className="w-6 text-center text-xs font-mono font-bold text-slate-500">
              {rowLetter}
            </span>
            <div className="flex space-x-2 sm:space-x-3">
              {rowsMap[rowLetter].map((seat) => (
                <button
                  key={seat.id}
                  type="button"
                  disabled={disabled || seat.status !== "AVAILABLE"}
                  onClick={() => handleSeatClick(seat)}
                  className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl border text-xs font-mono font-bold flex flex-col items-center justify-center transition-all duration-200 ${getSeatStyle(
                    seat
                  )}`}
                  title={`Seat ${seat.seatNumber || seat.id} (${seat.status})`}
                >
                  <Armchair className="w-3.5 h-3.5 mb-0.5" />
                  <span>{seat.seatNumber || seat.id}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="border-t border-slate-800/80 pt-4 flex flex-wrap items-center justify-around gap-3 text-xs text-slate-300">
        <div className="flex items-center space-x-1.5">
          <div className="w-4 h-4 rounded bg-slate-900 border border-slate-700"></div>
          <span>Available</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <div className="w-4 h-4 rounded bg-indigo-600 border border-indigo-400"></div>
          <span>Selected</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <div className="w-4 h-4 rounded bg-amber-500/20 border border-amber-500/40"></div>
          <span>Held</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <div className="w-4 h-4 rounded bg-slate-800 border border-slate-700 opacity-60"></div>
          <span>Booked</span>
        </div>
      </div>

      {selectedSeatObj && (
        <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-3 flex items-center justify-between text-xs">
          <span className="text-slate-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Selected Seat: <strong className="font-mono text-indigo-300 text-sm">{selectedSeatObj.seatNumber || selectedSeatObj.id}</strong>
          </span>
          <button
            type="button"
            onClick={() => onSelectSeat(null)}
            className="text-slate-400 hover:text-slate-200 underline"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
};

export default SeatSelector;
