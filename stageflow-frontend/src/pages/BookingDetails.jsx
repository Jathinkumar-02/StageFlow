import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getBookingById, cancelBooking } from "../services/bookingService";
import { getEvent } from "../services/eventService";
import { getErrorMessage } from "../services/api";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { Ticket, Calendar, MapPin, Armchair, ArrowLeft, CheckCircle2, QrCode } from "lucide-react";

const BookingDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const userId = user?.id || user?.userId;

  const [booking, setBooking] = useState(null);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchBooking = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getBookingById(id);
      setBooking(data);

      if (data?.eventId) {
        try {
          const eventData = await getEvent(data.eventId);
          setEvent(eventData);
        } catch (evtErr) {
          console.warn("Could not fetch associated event details", evtErr);
        }
      }
    } catch (err) {
      console.error("Failed to fetch booking details", err);
      setError(getErrorMessage(err, "Failed to load booking ticket details."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    if (!userId) {
      alert("User account identifier missing. Please log in again.");
      return;
    }
    setActionLoading(true);
    try {
      await cancelBooking(id, userId);
      fetchBooking();
    } catch (err) {
      alert(getErrorMessage(err, "Failed to cancel booking."));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <Loader message="Fetching ticket details..." />;
  if (error || !booking) return <ErrorMessage message={error || "Booking not found."} onRetry={fetchBooking} />;

  const canCancel = booking.status === "CONFIRMED" || booking.status === "PENDING";
  const displaySeat = booking.seatNumber || (booking.seatId ? `Seat #${booking.seatId}` : "N/A");

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <Link to="/my-bookings" className="inline-flex items-center space-x-2 text-sm text-slate-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to My Bookings</span>
      </Link>

      {/* Ticket Pass View */}
      <div className="glass-card rounded-3xl overflow-hidden border-indigo-500/30 shadow-2xl relative">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-indigo-900/80 via-slate-900 to-violet-900/80 p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono text-indigo-300 font-bold uppercase tracking-widest">
                StageFlow Digital Pass
              </span>
              <h2 className="text-xl font-bold text-slate-100">Booking #{booking.id}</h2>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${
              booking.status === "CONFIRMED"
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                : booking.status === "PENDING"
                ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                : "bg-rose-500/10 text-rose-400 border-rose-500/30"
            }`}
          >
            {booking.status}
          </span>
        </div>

        {/* Ticket Content */}
        <div className="p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">{event?.name || booking.eventName || `Event #${booking.eventId}`}</h1>
            <p className="text-slate-400 text-sm mt-1">{event?.description || "Microservices Event Ticket"}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-slate-800">
            <div className="flex items-center space-x-3">
              <Armchair className="w-5 h-5 text-indigo-400" />
              <div>
                <span className="text-xs text-slate-400 block">Reserved Seat</span>
                <span className="font-mono text-lg font-bold text-indigo-300">{displaySeat}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Calendar className="w-5 h-5 text-indigo-400" />
              <div>
                <span className="text-xs text-slate-400 block">Date & Time</span>
                <span className="text-sm font-semibold text-slate-200">
                  {event?.eventDate ? new Date(event.eventDate).toLocaleString() : "Scheduled"}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <MapPin className="w-5 h-5 text-indigo-400" />
              <div>
                <span className="text-xs text-slate-400 block">Venue</span>
                <span className="text-sm font-semibold text-slate-200">{event?.venue || "Auditorium"}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <CheckCircle2 className="w-5 h-5 text-indigo-400" />
              <div>
                <span className="text-xs text-slate-400 block">Holder ID</span>
                <span className="font-mono text-sm text-slate-200">User #{booking.userId || userId}</span>
              </div>
            </div>
          </div>

          {/* QR Code Mockup */}
          <div className="bg-slate-900/90 rounded-2xl p-6 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest block">
                Verification Barcode
              </span>
              <p className="text-xs text-slate-400">Present this QR code at the venue gate for instant admission.</p>
            </div>
            <div className="p-3 bg-white rounded-xl text-slate-950 flex items-center justify-center shrink-0">
              <QrCode className="w-16 h-16" />
            </div>
          </div>
        </div>

        {/* Ticket Footer */}
        {canCancel && (
          <div className="px-8 py-4 bg-slate-900/60 border-t border-slate-800 flex justify-end">
            <button
              onClick={handleCancel}
              disabled={actionLoading}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-500/10 border border-rose-500/20 transition-colors"
            >
              {actionLoading ? "Cancelling..." : "Cancel Booking"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingDetails;
