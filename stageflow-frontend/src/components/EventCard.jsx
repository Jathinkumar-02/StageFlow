import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Calendar, Users, ArrowRight } from "lucide-react";

const getStatusBadge = (status) => {
  switch (status?.toUpperCase()) {
    case "UPCOMING":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
    case "ONGOING":
      return "bg-amber-500/10 text-amber-400 border-amber-500/30 animate-pulse";
    case "COMPLETED":
      return "bg-slate-500/10 text-slate-400 border-slate-500/30";
    case "CANCELLED":
      return "bg-rose-500/10 text-rose-400 border-rose-500/30";
    default:
      return "bg-indigo-500/10 text-indigo-400 border-indigo-500/30";
  }
};

const formatDate = (dateString) => {
  if (!dateString) return "TBD";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (e) {
    return dateString;
  }
};

const EventCard = ({ event }) => {
  const {
    id,
    name,
    description,
    venue,
    eventDate,
    capacity = 100,
    availableSeats = 100,
    status = "UPCOMING",
  } = event;

  const bookedSeats = Math.max(0, capacity - availableSeats);
  const percentAvailable = capacity > 0 ? Math.round((availableSeats / capacity) * 100) : 0;

  return (
    <div className="glass-card rounded-2xl overflow-hidden hover:border-indigo-500/40 transition-all duration-300 flex flex-col group hover:shadow-xl hover:shadow-indigo-500/10">
      {/* Header Banner accent */}
      <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
      
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-start justify-between gap-2 mb-3">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(
                status
              )}`}
            >
              {status}
            </span>
            <span className="text-xs font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">
              #{id}
            </span>
          </div>

          <h3 className="text-lg font-bold text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-1">
            {name}
          </h3>

          <p className="text-slate-400 text-sm mt-2 line-clamp-2 leading-relaxed">
            {description || "No description provided for this event."}
          </p>
        </div>

        <div className="space-y-3 pt-2">
          {/* Metadata */}
          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex items-center space-x-2">
              <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="truncate">{venue || "Venue TBD"}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>{formatDate(eventDate)}</span>
            </div>
          </div>

          {/* Capacity Progress Bar */}
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 flex items-center gap-1">
                <Users className="w-3 h-3 text-indigo-400" />
                Available Seats
              </span>
              <span className={`font-mono font-medium ${availableSeats === 0 ? "text-rose-400" : "text-emerald-400"}`}>
                {availableSeats} / {capacity}
              </span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${
                  availableSeats === 0
                    ? "bg-rose-500"
                    : percentAvailable < 20
                    ? "bg-amber-500"
                    : "bg-indigo-500"
                }`}
                style={{ width: `${percentAvailable}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer Button */}
      <div className="px-6 py-4 bg-slate-900/60 border-t border-slate-800/80 flex items-center justify-between">
        <span className="text-xs text-slate-400 font-medium">
          {availableSeats === 0 ? (
            <span className="text-rose-400 font-semibold">Sold Out</span>
          ) : (
            `${percentAvailable}% available`
          )}
        </span>

        <Link
          to={`/events/${id}`}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors group-hover:translate-x-0.5"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default EventCard;
