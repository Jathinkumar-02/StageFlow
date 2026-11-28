import React from "react";
import { Link } from "react-router-dom";
import { Ticket, Calendar, Armchair, AlertCircle, CheckCircle, XCircle, Clock } from "lucide-react";

const getStatusBadge = (status) => {
  switch (status?.toUpperCase()) {
    case "CONFIRMED":
      return {
        bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
        icon: <CheckCircle className="w-3.5 h-3.5" />,
      };
    case "PENDING":
      return {
        bg: "bg-amber-500/10 text-amber-400 border-amber-500/30 animate-pulse",
        icon: <Clock className="w-3.5 h-3.5" />,
      };
    case "CANCELLED":
      return {
        bg: "bg-rose-500/10 text-rose-400 border-rose-500/30",
        icon: <XCircle className="w-3.5 h-3.5" />,
      };
    case "EXPIRED":
      return {
        bg: "bg-slate-500/10 text-slate-400 border-slate-500/30",
        icon: <AlertCircle className="w-3.5 h-3.5" />,
      };
    default:
      return {
        bg: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30",
        icon: <Ticket className="w-3.5 h-3.5" />,
      };
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return "N/A";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (e) {
    return dateStr;
  }
};

const BookingCard = ({ booking, onCancel }) => {
  const {
    id,
    eventId,
    eventName = `Event #${eventId || "N/A"}`,
    seatId,
    seatNumber,
    status = "PENDING",
    createdAt,
  } = booking;

  const statusBadge = getStatusBadge(status);
  const canCancel = status === "CONFIRMED" || status === "PENDING";
  const displaySeat = seatNumber || (seatId ? `Seat #${seatId}` : "N/A");

  return (
    <div className="glass-card rounded-2xl p-5 hover:border-indigo-500/30 transition-all duration-200 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Ticket className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-mono text-slate-400">Booking #{id}</span>
            <h4 className="text-base font-semibold text-slate-100">{eventName}</h4>
          </div>
        </div>

        <span className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusBadge.bg}`}>
          {statusBadge.icon}
          <span>{status}</span>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 py-2 bg-slate-900/50 rounded-xl p-3 border border-slate-800/80 text-xs">
        <div className="flex items-center space-x-2">
          <Armchair className="w-4 h-4 text-indigo-400" />
          <div>
            <span className="text-slate-400 block">Seat</span>
            <span className="font-mono font-bold text-slate-200">{displaySeat}</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <div>
            <span className="text-slate-400 block">Booked On</span>
            <span className="text-slate-200 font-medium">{formatDate(createdAt)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <Link
          to={`/booking/${id}`}
          className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          View Ticket Details &rarr;
        </Link>

        {canCancel && onCancel && (
          <button
            onClick={() => onCancel(id)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-colors"
          >
            Cancel Bookings
          </button>
        )}
      </div>
    </div>
  );
};

export default BookingCard;
