import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getUserBookings, cancelBooking } from "../services/bookingService";
import { getErrorMessage } from "../services/api";
import BookingCard from "../components/BookingCard";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { Ticket, ArrowRight } from "lucide-react";

const STATUS_TABS = ["All", "CONFIRMED", "PENDING", "CANCELLED", "EXPIRED"];

const MyBookings = () => {
  const { user } = useAuth();
  const userId = user?.id || user?.userId;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [actionMessage, setActionMessage] = useState("");

  const fetchBookings = async () => {
    if (!userId) {
      setBookings([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await getUserBookings(userId);
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load user bookings", err);
      setError(getErrorMessage(err, "Unable to retrieve your bookings."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [userId]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    if (!userId) {
      alert("User account identifier missing. Please log in again.");
      return;
    }

    try {
      await cancelBooking(bookingId, userId);
      setActionMessage(`Booking #${bookingId} cancelled successfully.`);
      fetchBookings();
    } catch (err) {
      console.error("Cancel booking error", err);
      alert(getErrorMessage(err, "Failed to cancel booking."));
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (selectedFilter === "All") return true;
    return b.status?.toUpperCase() === selectedFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">My Bookings</h1>
          <p className="text-slate-400 text-sm mt-1">View and manage all your event seat reservations</p>
        </div>

        <Link to="/events" className="gradient-btn px-5 py-2.5 rounded-xl font-semibold text-xs inline-flex items-center space-x-1.5 self-start sm:self-auto">
          <span>Book New Seat</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {actionMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400">
          {actionMessage}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="glass-card p-2.5 rounded-2xl flex items-center space-x-2 overflow-x-auto">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setSelectedFilter(tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedFilter === tab
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/80"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {loading ? (
        <Loader message="Loading your bookings..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchBookings} />
      ) : filteredBookings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onCancel={handleCancelBooking} />
          ))}
        </div>
      ) : (
        <div className="glass-card p-12 text-center rounded-2xl max-w-md mx-auto space-y-4">
          <Ticket className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-slate-200">
            {selectedFilter === "All" ? "No Bookings Found" : `No ${selectedFilter} Bookings`}
          </h3>
          <p className="text-slate-400 text-xs">
            {selectedFilter === "All"
              ? "You haven't booked any events yet. Browse our catalog to reserve seats."
              : `You currently have no bookings matching status ${selectedFilter}.`}
          </p>
          <Link to="/events" className="inline-block gradient-btn px-5 py-2.5 rounded-xl text-xs font-semibold">
            Explore Events
          </Link>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
