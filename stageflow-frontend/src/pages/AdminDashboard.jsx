import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getEvents } from "../services/eventService";
import { getAdminAllUsers } from "../services/userService";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { Calendar, Users, Armchair, PlusCircle, ShieldAlert, ArrowRight, Activity } from "lucide-react";

const AdminDashboard = () => {
  const [events, setEvents] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAdminOverview = async () => {
      setLoading(true);
      setError(null);
      try {
        const [eventsData, usersData] = await Promise.all([
          getEvents().catch(() => []),
          getAdminAllUsers().catch(() => []),
        ]);

        setEvents(Array.isArray(eventsData) ? eventsData : []);
        setUsers(Array.isArray(usersData) ? usersData : []);
      } catch (err) {
        console.error("Failed to load admin overview", err);
        setError("Unable to load admin management statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchAdminOverview();
  }, []);

  const totalCapacity = events.reduce((acc, e) => acc + (e.capacity || 0), 0);
  const availableSeats = events.reduce((acc, e) => acc + (e.availableSeats ?? e.capacity ?? 0), 0);

  if (loading) return <Loader message="Loading admin metrics..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-purple-400 font-bold uppercase tracking-widest">
            Administrator Portal
          </span>
          <h1 className="text-3xl font-extrabold text-slate-100">System Dashboard</h1>
        </div>

        <Link
          to="/admin/events/create"
          className="gradient-btn px-5 py-2.5 rounded-xl font-semibold text-xs inline-flex items-center space-x-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create New Event</span>
        </Link>
      </div>

      {/* Aggregate Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6 rounded-2xl flex items-center space-x-4 border-indigo-500/20">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Total Events</span>
            <span className="text-2xl font-bold font-mono text-slate-100">{events.length}</span>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center space-x-4 border-purple-500/20">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Armchair className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Total Capacity</span>
            <span className="text-2xl font-bold font-mono text-slate-100">{totalCapacity}</span>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center space-x-4 border-emerald-500/20">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Available Seats</span>
            <span className="text-2xl font-bold font-mono text-slate-100">{availableSeats}</span>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center space-x-4 border-pink-500/20">
          <div className="w-12 h-12 rounded-2xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Total System Users</span>
            <span className="text-2xl font-bold font-mono text-slate-100">{users.length}</span>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 rounded-2xl space-y-4 hover:border-indigo-500/40 transition-colors">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-400" />
              <span>Event Management</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">{events.length} Active</span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            Create new stage events, adjust capacities, edit venue descriptions, or cancel scheduled shows.
          </p>
          <div className="flex gap-3 pt-2">
            <Link
              to="/admin/events"
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 inline-flex items-center space-x-1.5"
            >
              <span>Manage Events</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/admin/events/create"
              className="gradient-btn px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center space-x-1.5"
            >
              <span>Create Event</span>
            </Link>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl space-y-4 hover:border-purple-500/40 transition-colors">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-400" />
              <span>User Directory</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">{users.length} Registered</span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            Inspect registered accounts, review administrative roles, and inspect user profile data.
          </p>
          <div className="pt-2">
            <Link
              to="/admin/users"
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 inline-flex items-center space-x-1.5"
            >
              <span>View Users List</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
