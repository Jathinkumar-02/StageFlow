import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getEvents } from "../services/eventService";
import EventCard from "../components/EventCard";
import Loader from "../components/Loader";
import { Search, Compass, Armchair, CheckCircle2, PartyPopper, Sparkles, ArrowRight } from "lucide-react";

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await getEvents();
        setEvents(Array.isArray(data) ? data.slice(0, 3) : []);
      } catch (err) {
        console.error("Failed to load featured events", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 md:py-24 text-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-600/30 via-purple-600/20 to-pink-500/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-4 space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Microservices-Powered Ticketing Engine</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-100 tracking-tight leading-tight">
            Discover. Book. <br />
            <span className="gradient-text">Experience.</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Find and book real-time seats for college fests, concerts, technical symposiums, and live events with StageFlow's automated capacity control.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/events"
              className="gradient-btn px-7 py-3.5 rounded-xl font-semibold text-base shadow-xl flex items-center space-x-2 w-full sm:w-auto justify-center"
            >
              <span>Explore Events</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            {!isAuthenticated ? (
              <Link
                to="/login"
                className="px-7 py-3.5 rounded-xl font-semibold text-base text-slate-200 bg-slate-900 border border-slate-700/80 hover:bg-slate-800 transition-colors w-full sm:w-auto justify-center"
              >
                Login
              </Link>
            ) : (
              <Link
                to="/dashboard"
                className="px-7 py-3.5 rounded-xl font-semibold text-base text-slate-200 bg-slate-900 border border-slate-700/80 hover:bg-slate-800 transition-colors w-full sm:w-auto justify-center"
              >
                Go to Dashboard
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Featured Events Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100">Featured Events</h2>
            <p className="text-slate-400 text-sm mt-1">Discover top trending events available for booking</p>
          </div>
          <Link
            to="/events"
            className="text-sm font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
          >
            <span>View All Events</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <Loader message="Loading featured events..." />
        ) : events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="glass-card p-12 text-center rounded-2xl max-w-lg mx-auto space-y-3">
            <Compass className="w-12 h-12 text-indigo-400 mx-auto" />
            <h3 className="text-lg font-semibold text-slate-200">No Events Found</h3>
            <p className="text-slate-400 text-sm">Check back soon or explore our event catalog.</p>
            <Link to="/events" className="gradient-btn inline-block px-5 py-2 rounded-lg text-sm font-medium mt-2">
              Browse Catalog
            </Link>
          </div>
        )}
      </section>

      {/* How StageFlow Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <h2 className="text-3xl font-bold text-slate-100">How StageFlow Works</h2>
          <p className="text-slate-400 text-sm">Seamless event discovery and instant seat reservation in four simple steps</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-card p-6 rounded-2xl text-center space-y-4 relative group hover:border-indigo-500/40 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto font-bold text-xl group-hover:scale-110 transition-transform">
              <Compass className="w-6 h-6" />
            </div>
            <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest block">Step 1</span>
            <h3 className="text-lg font-bold text-slate-200">Discover Events</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Explore upcoming concerts, cultural fests, and workshops filtered by status and venue.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl text-center space-y-4 relative group hover:border-indigo-500/40 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto font-bold text-xl group-hover:scale-110 transition-transform">
              <Armchair className="w-6 h-6" />
            </div>
            <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest block">Step 2</span>
            <h3 className="text-lg font-bold text-slate-200">Select Your Seat</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              View live seat maps with real-time seat status indicators and pick your preferred location.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl text-center space-y-4 relative group hover:border-indigo-500/40 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto font-bold text-xl group-hover:scale-110 transition-transform">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest block">Step 3</span>
            <h3 className="text-lg font-bold text-slate-200">Confirm Booking</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Hold your seat temporarily while finalizing your details and confirm with one click.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl text-center space-y-4 relative group hover:border-indigo-500/40 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto font-bold text-xl group-hover:scale-110 transition-transform">
              <PartyPopper className="w-6 h-6" />
            </div>
            <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest block">Step 4</span>
            <h3 className="text-lg font-bold text-slate-200">Enjoy the Event</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Access your digital ticket details directly from your user dashboard anytime.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
