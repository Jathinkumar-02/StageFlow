import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getEvent } from "../services/eventService";
import { holdSeat, confirmBooking, cancelBooking, getEventSeats, generateEventSeats } from "../services/bookingService";
import { getErrorMessage } from "../services/api";
import SeatSelector from "../components/SeatSelector";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { Calendar, MapPin, Users, ArrowLeft, Clock, AlertCircle, Shield, Sparkles, LogIn } from "lucide-react";

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const userId = user?.id || user?.userId;

  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedSeat, setSelectedSeat] = useState(null);
  const [bookingStep, setBookingStep] = useState("SELECT"); // SELECT | HOLD
  const [currentBooking, setCurrentBooking] = useState(null);
  const [holdSecondsLeft, setHoldSecondsLeft] = useState(300);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState(null);

  const [generateLoading, setGenerateLoading] = useState(false);
  const [adminMessage, setAdminMessage] = useState(null);

  const fetchEventAndSeats = async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const eventData = await getEvent(id);
      setEvent(eventData);

      try {
        const seatsData = await getEventSeats(id);
        setSeats(Array.isArray(seatsData) ? seatsData : []);
      } catch (seatErr) {
        console.warn("Failed to fetch seats for event", seatErr);
      }
    } catch (err) {
      console.error("Failed to load event details", err);
      if (!silent) {
        setError(getErrorMessage(err, "Unable to load event details. Please check your connection."));
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchEventAndSeats(false);
  }, [id]);

  // Hold expiration countdown timer
  useEffect(() => {
    if (bookingStep !== "HOLD" || !currentBooking) return;

    const timer = setInterval(() => {
      setHoldSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setBookingStep("SELECT");
          setCurrentBooking(null);
          setSelectedSeat(null);
          setActionError("Your 5-minute seat hold has expired. Please choose a seat to hold again.");
          fetchEventAndSeats(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [bookingStep, currentBooking]);

  const handleGenerateSeats = async () => {
    setGenerateLoading(true);
    setAdminMessage(null);
    setActionError(null);
    try {
      await generateEventSeats(id);
      setAdminMessage("Seats successfully generated for this event!");
      await fetchEventAndSeats(true);
    } catch (err) {
      console.error("Seat generation failed", err);
      setActionError(getErrorMessage(err, "Failed to generate seats."));
    } finally {
      setGenerateLoading(false);
    }
  };

  const handleHoldSeat = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }

    if (!userId) {
      setActionError("Your user account ID is missing. Please log in again.");
      return;
    }

    if (!selectedSeat || actionLoading) return;
    setActionLoading(true);
    setActionError(null);

    try {
      const res = await holdSeat(id, selectedSeat, userId);
      setCurrentBooking(res);
      setHoldSecondsLeft(300); // 5-minute standard hold window
      setBookingStep("HOLD");
      // Silently refresh without full-page loader flicker
      fetchEventAndSeats(true);
    } catch (err) {
      console.error("Hold seat error", err);
      setActionError(getErrorMessage(err, "Failed to hold seat. The seat may already be taken or unavailable."));
      // Immediately refresh seats so the grid updates state in case another user took it
      fetchEventAndSeats(true);
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (!currentBooking || actionLoading) return;
    if (!userId) {
      setActionError("Your user account ID is missing. Please log in again.");
      return;
    }

    setActionLoading(true);
    setActionError(null);

    try {
      await confirmBooking(currentBooking.id, userId);
      navigate(`/booking/${currentBooking.id}`);
    } catch (err) {
      console.error("Confirm booking error", err);
      const errorMsg = getErrorMessage(err, "Failed to confirm booking.");
      setActionError(errorMsg);

      // If hold expired, automatically reset hold state so user can select another seat
      if (
        errorMsg.toLowerCase().includes("expired") ||
        (err.response?.data?.message && err.response.data.message.toLowerCase().includes("expired"))
      ) {
        setBookingStep("SELECT");
        setCurrentBooking(null);
        setSelectedSeat(null);
        fetchEventAndSeats(true);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelHold = async () => {
    if (currentBooking && userId) {
      try {
        await cancelBooking(currentBooking.id, userId);
      } catch (err) {
        console.warn("Cancel hold error", err);
      }
    }
    setBookingStep("SELECT");
    setCurrentBooking(null);
    setSelectedSeat(null);
    fetchEventAndSeats(true);
  };

  if (loading) return <Loader message="Loading event details & seats..." />;
  if (error || !event) return <ErrorMessage message={error || "Event not found."} onRetry={() => fetchEventAndSeats(false)} />;

  const isSoldOut = event.availableSeats === 0;
  const isBookingDisabled = event.status !== "UPCOMING" || isSoldOut;

  const selectedSeatObj = seats.find((s) => s.id === selectedSeat);
  const displaySeatLabel = selectedSeatObj ? selectedSeatObj.seatNumber : (selectedSeat ? `Seat #${selectedSeat}` : "N/A");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Back link */}
      <Link to="/events" className="inline-flex items-center space-x-2 text-sm text-slate-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Events Catalog</span>
      </Link>

      {/* Admin Quick Action Banner (Shown ONLY to ADMIN) */}
      {isAdmin && (
        <div className="glass-card border-indigo-500/30 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-widest block">
                Administrator Actions
              </span>
              <p className="text-xs text-slate-300">
                {seats.length === 0
                  ? "Seats have not been generated yet for this event."
                  : `${seats.length} total seats generated in database.`}
              </p>
            </div>
          </div>

          <button
            onClick={handleGenerateSeats}
            disabled={generateLoading}
            className="gradient-btn px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center space-x-2 shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>{generateLoading ? "Generating Seats..." : seats.length === 0 ? "Generate Seats" : "Regenerate Seats"}</span>
          </button>
        </div>
      )}

      {adminMessage && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400">
          {adminMessage}
        </div>
      )}

      {/* Main Event Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Event Specs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-8 rounded-3xl space-y-6">
            <div className="flex items-center justify-between gap-4">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                {event.status}
              </span>
              <span className="text-xs font-mono text-slate-400">Event ID #{event.id}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100">{event.name}</h1>

            <p className="text-slate-300 text-base leading-relaxed">
              {event.description || "Join us for an exciting live event with real-time seat reservation."}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Venue Location</span>
                  <span className="text-sm font-semibold text-slate-200">{event.venue || "College Auditorium"}</span>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-slate-400 block">Date & Time</span>
                  <span className="text-sm font-semibold text-slate-200">
                    {event.eventDate ? new Date(event.eventDate).toLocaleString() : "TBD"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Capacity Statistics */}
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-3xl space-y-4">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400" />
              <span>Event Capacity</span>
            </h3>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Total Seats</span>
                <span className="font-mono font-bold text-slate-200">{event.capacity || 100}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Available Seats</span>
                <span className={`font-mono font-bold ${isSoldOut ? "text-rose-400" : "text-emerald-400"}`}>
                  {event.availableSeats ?? 100}
                </span>
              </div>

              <div className="w-full bg-slate-900 rounded-full h-3 overflow-hidden p-0.5 border border-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isSoldOut ? "bg-rose-500" : "bg-gradient-to-r from-indigo-500 to-emerald-400"
                  }`}
                  style={{
                    width: `${
                      event.capacity > 0
                        ? Math.max(0, Math.min(100, Math.round(((event.availableSeats ?? 100) / event.capacity) * 100)))
                        : 0
                    }%`,
                  }}
                />
              </div>

              {isBookingDisabled && (
                <div className="bg-rose-500/10 border border-rose-500/30 p-3 rounded-xl text-xs text-rose-400 flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    {isSoldOut ? "Sold Out! No seats available." : `Booking disabled for ${event.status} events.`}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Seat Selection & Hold Workflow */}
      {!isBookingDisabled && (
        <div className="space-y-6">
          <div className="border-t border-slate-800 pt-8">
            <h2 className="text-2xl font-bold text-slate-100 text-center mb-2">Select Your Seat</h2>
            <p className="text-slate-400 text-sm text-center mb-6">
              Pick a seat from the interactive grid below to reserve your entry
            </p>

            <SeatSelector
              selectedSeat={selectedSeat}
              onSelectSeat={setSelectedSeat}
              seats={seats}
              disabled={bookingStep !== "SELECT"}
            />
          </div>

          {/* Action Box */}
          <div className="max-w-xl mx-auto space-y-4 text-center">
            {actionError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400">
                {actionError}
              </div>
            )}

            {seats.length > 0 && bookingStep === "SELECT" && (
              <>
                {!isAuthenticated ? (
                  <button
                    onClick={() => navigate("/login", { state: { from: location } })}
                    className="gradient-btn w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center space-x-2"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Log in to Reserve Seat</span>
                  </button>
                ) : (
                  <button
                    onClick={handleHoldSeat}
                    disabled={!selectedSeat || actionLoading}
                    className={`gradient-btn w-full py-3.5 rounded-xl font-bold text-sm ${
                      !selectedSeat ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {actionLoading ? "Holding Seat..." : selectedSeat ? `Hold Seat ${displaySeatLabel}` : "Select a Seat to Hold"}
                  </button>
                )}
              </>
            )}

            {bookingStep === "HOLD" && (
              <div className="glass-card border-amber-500/30 p-6 rounded-2xl space-y-4 text-center">
                <div className="flex items-center justify-center space-x-2 text-amber-400 text-sm font-semibold">
                  <Clock className="w-5 h-5 animate-pulse text-amber-400" />
                  <span>Seat {displaySeatLabel} Held Temporarily</span>
                </div>
                <div className="inline-flex items-center space-x-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-mono text-amber-300">
                  <span>Hold Expires In:</span>
                  <span className="font-bold text-sm text-amber-200">
                    {Math.floor(holdSecondsLeft / 60)}:{(holdSecondsLeft % 60).toString().padStart(2, "0")}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  You have reserved seat <strong className="font-mono text-amber-300">{displaySeatLabel}</strong>. Please confirm your booking before the reservation hold timer elapses.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={handleConfirmBooking}
                    disabled={actionLoading}
                    className="gradient-btn flex-1 py-3 rounded-xl font-bold text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {actionLoading ? "Confirming..." : "Confirm Booking"}
                  </button>
                  <button
                    onClick={handleCancelHold}
                    disabled={actionLoading}
                    className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 disabled:opacity-60"
                  >
                    Cancel Hold
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetails;
