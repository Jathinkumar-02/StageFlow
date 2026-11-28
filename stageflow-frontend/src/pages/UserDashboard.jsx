import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getUserBookings } from "../services/bookingService";
import { getEvents } from "../services/eventService";
import BookingCard from "../components/BookingCard";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { Ticket, Calendar, CheckCircle2, ArrowRight, User } from "lucide-react";

const UserDashboard = () => {
  const { user } = useAuth();
  const userId = user?.id || user?.userId;

  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [bookingsData, eventsData] = await Promise.all([
          userId ? getUserBookings(userId).catch(() => []) : Promise.resolve([]),
          getEvents().catch(() => []),
        ]);

        setBookings(Array.isArray(bookingsData) ? bookingsData : []);
        setEvents(Array.isArray(eventsData) ? eventsData : []);
      } catch (err) {
        console.error("Dashboard fetch failed", err);
        setError("Unable to load user dashboard metrics.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [userId]);

  const confirmedCount = bookings.filter((b) => b.status === "CONFIRMED").length;
  const upcomingEvents = events.filter((e) => e.status === "UPCOMING").slice(0, 2);
  const recentBookings = bookings.slice(0, 3);

  if (loading) return <Loader message="Loading dashboard..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Hero Banner */}
      <div className="glass-card p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 z-10">
          <span className="text-xs font-mono text-indigo-400 font-semibold uppercase tracking-wider">
            User Control Panel
          </span>
          <h1 className="text-3xl font-extrabold text-slate-100">
            Welcome, <span className="gradient-text">{user?.name || "Attendee"}</span> 👋
          </h1>
          <p className="text-slate-400 text-sm max-w-lg">
            Manage your seat holds, view confirmed tickets, and explore upcoming campus events.
          </p>
        </div>

        <Link
          to="/events"
          className="gradient-btn px-6 py-3 rounded-xl font-semibold text-sm flex items-center space-x-2 z-10 shrink-0"
        >
          <span>Explore Events</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-2xl flex items-center space-x-4 border-indigo-500/20">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Ticket className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Total Bookings</span>
            <span className="text-2xl font-bold font-mono text-slate-100">{bookings.length}</span>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center space-x-4 border-emerald-500/20">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Confirmed Tickets</span>
            <span className="text-2xl font-bold font-mono text-slate-100">{confirmedCount}</span>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center space-x-4 border-purple-500/20">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Upcoming Events</span>
            <span className="text-2xl font-bold font-mono text-slate-100">{upcomingEvents.length}</span>
          </div>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Bookings List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-lg font-bold text-slate-100">Recent Bookings</h3>
            <Link to="/my-bookings" className="text-xs font-semibold text-indigo-400 hover:underline">
              View All ({bookings.length})
            </Link>
          </div>

          {recentBookings.length > 0 ? (
            <div className="space-y-4">
              {recentBookings.map((b) => (
                <BookingCard key={b.id} booking={b} />
              ))}
            </div>
          ) : (
            <div className="glass-card p-8 rounded-2xl text-center space-y-3">
              <Ticket className="w-10 h-10 text-slate-500 mx-auto" />
              <p className="text-slate-400 text-sm">You haven't booked any event seats yet.</p>
              <Link to="/events" className="inline-block gradient-btn px-4 py-2 rounded-lg text-xs font-semibold">
                Browse Events
              </Link>
            </div>
          )}
        </div>

        {/* Sidebar: Recommended Upcoming Events */}
        <div className="space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-lg font-bold text-slate-100">Upcoming Events</h3>
          </div>

          {upcomingEvents.length > 0 ? (
            <div className="space-y-3">
              {upcomingEvents.map((evt) => (
                <div key={evt.id} className="glass-card p-4 rounded-xl space-y-2 border-slate-800">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    {evt.status}
                  </span>
                  <h4 className="text-sm font-semibold text-slate-200">{evt.name}</h4>
                  <p className="text-xs text-slate-400 line-clamp-1">{evt.venue}</p>
                  <Link
                    to={`/events/${evt.id}`}
                    className="inline-block text-xs font-semibold text-indigo-400 hover:underline pt-1"
                  >
                    Select Seat & Reserve →
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card p-6 rounded-xl text-center text-xs text-slate-400">
              No upcoming events found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
