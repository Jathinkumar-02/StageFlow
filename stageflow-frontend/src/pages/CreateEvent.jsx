import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createEvent } from "../services/eventService";
import { getErrorMessage } from "../services/api";
import { ArrowLeft, Calendar, MapPin, Users, PlusCircle, AlertCircle } from "lucide-react";

const CreateEvent = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    venue: "",
    eventDate: "",
    capacity: 100,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "capacity" ? Number(value) : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, description, venue, eventDate, capacity } = formData;

    if (!name || !venue || !eventDate || !capacity) {
      setError("Please fill in all required event details.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // POST /api/events
      // Example payload: { name, description, venue, eventDate: "2026-10-15T10:00:00", capacity: 100 }
      const formattedDate = new Date(eventDate).toISOString().slice(0, 19);
      await createEvent({
        name,
        description,
        venue,
        eventDate: formattedDate,
        capacity,
      });

      navigate("/admin/events");
    } catch (err) {
      console.error("Create event failed", err);
      setError(getErrorMessage(err, "Failed to create event. Check backend service logs."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <Link to="/admin/events" className="inline-flex items-center space-x-2 text-sm text-slate-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Events Table</span>
      </Link>

      <div className="space-y-2">
        <span className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-widest">
          Admin Action
        </span>
        <h1 className="text-3xl font-extrabold text-slate-100">Create New Event</h1>
        <p className="text-slate-400 text-sm">Fill in the event specifications to publish to the platform</p>
      </div>

      <div className="glass-card p-8 rounded-3xl space-y-6 border-slate-800">
        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">Event Name *</label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. StageFlow College Fest 2026"
              className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">Description</label>
            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Annual college cultural and technical festival..."
              className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">Venue *</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="venue"
                  required
                  value={formData.venue}
                  onChange={handleChange}
                  placeholder="e.g. Main Auditorium"
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">Event Date & Time *</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="datetime-local"
                  name="eventDate"
                  required
                  value={formData.eventDate}
                  onChange={handleChange}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 block">Total Seat Capacity *</label>
            <div className="relative">
              <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                name="capacity"
                min={1}
                max={10000}
                required
                value={formData.capacity}
                onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3">
            <Link to="/admin/events" className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="gradient-btn px-6 py-2.5 rounded-xl text-xs font-bold inline-flex items-center space-x-2"
            >
              {loading ? (
                <span>Publishing Event...</span>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4" />
                  <span>Publish Event</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;
