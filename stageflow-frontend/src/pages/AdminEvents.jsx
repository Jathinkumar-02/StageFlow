import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getEvents, deleteEvent } from "../services/eventService";
import { generateEventSeats } from "../services/bookingService";
import { getErrorMessage } from "../services/api";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { PlusCircle, Edit3, Trash2, Eye, Calendar, MapPin, Users, Search, Armchair } from "lucide-react";

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [generatingId, setGeneratingId] = useState(null);

  const fetchEventsList = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getEvents();
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch admin events", err);
      setError(getErrorMessage(err, "Unable to load events management table."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventsList();
  }, []);

  const handleGenerateSeats = async (id, name) => {
    setGeneratingId(id);
    setActionMessage("");
    try {
      await generateEventSeats(id);
      setActionMessage(`Seats generated successfully for "${name}" (ID #${id}).`);
      fetchEventsList();
    } catch (err) {
      console.error("Generate seats failed", err);
      alert(getErrorMessage(err, "Failed to generate seats."));
    } finally {
      setGeneratingId(null);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete this event?\n\n"${name}"`)) {
      return;
    }

    try {
      await deleteEvent(id);
      setActionMessage(`Event "${name}" deleted successfully.`);
      fetchEventsList();
    } catch (err) {
      console.error("Delete event failed", err);
      alert(getErrorMessage(err, "Failed to delete event."));
    }
  };

  const filteredEvents = events.filter(
    (e) =>
      e.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.venue?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">Manage Events</h1>
          <p className="text-slate-400 text-sm mt-1">Add, edit, or remove events from the StageFlow registry</p>
        </div>

        <Link
          to="/admin/events/create"
          className="gradient-btn px-5 py-2.5 rounded-xl font-semibold text-xs inline-flex items-center space-x-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create New Event</span>
        </Link>
      </div>

      {actionMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400">
          {actionMessage}
        </div>
      )}

      {/* Search Input */}
      <div className="glass-card p-4 rounded-2xl flex items-center space-x-3 max-w-md">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter admin events by title or venue..."
          className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
        />
      </div>

      {/* Table / List View */}
      {loading ? (
        <Loader message="Loading events registry..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchEventsList} />
      ) : filteredEvents.length > 0 ? (
        <div className="glass-card rounded-2xl overflow-hidden border-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/80 text-xs font-mono uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Event Name</th>
                  <th className="px-6 py-4">Venue</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Capacity</th>
                  <th className="px-6 py-4">Available</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredEvents.map((evt) => (
                  <tr key={evt.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">#{evt.id}</td>
                    <td className="px-6 py-4 font-semibold text-slate-100">{evt.name}</td>
                    <td className="px-6 py-4 text-xs text-slate-300">{evt.venue}</td>
                    <td className="px-6 py-4 text-xs text-slate-300">
                      {evt.eventDate ? new Date(evt.eventDate).toLocaleDateString() : "TBD"}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-200">{evt.capacity}</td>
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-emerald-400">
                      {evt.availableSeats ?? evt.capacity}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                        {evt.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleGenerateSeats(evt.id, evt.name)}
                        disabled={generatingId === evt.id}
                        className="p-1.5 inline-flex items-center text-slate-400 hover:text-emerald-400 transition-colors disabled:opacity-50"
                        title="Generate Seats (Admin)"
                      >
                        <Armchair className={`w-4 h-4 ${generatingId === evt.id ? "animate-spin text-emerald-400" : ""}`} />
                      </button>
                      <Link
                        to={`/events/${evt.id}`}
                        className="p-1.5 inline-flex items-center text-slate-400 hover:text-indigo-400 transition-colors"
                        title="View Public Event Page"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/admin/events/edit/${evt.id}`}
                        className="p-1.5 inline-flex items-center text-slate-400 hover:text-amber-400 transition-colors"
                        title="Edit Event"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(evt.id, evt.name)}
                        className="p-1.5 inline-flex items-center text-slate-400 hover:text-rose-400 transition-colors"
                        title="Delete Event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass-card p-12 text-center rounded-2xl max-w-md mx-auto space-y-3">
          <Calendar className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-slate-200">No Events Found</h3>
          <p className="text-slate-400 text-xs">No events registered yet or matching filter.</p>
          <Link to="/admin/events/create" className="gradient-btn inline-block px-4 py-2 rounded-xl text-xs font-semibold">
            Create First Event
          </Link>
        </div>
      )}
    </div>
  );
};

export default AdminEvents;
