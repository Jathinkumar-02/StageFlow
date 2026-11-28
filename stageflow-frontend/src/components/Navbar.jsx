import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Ticket, Menu, X, LogOut, User, LayoutDashboard, Calendar, Users as UsersIcon, PlusCircle } from "lucide-react";

const Navbar = () => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const linkClass = (path) =>
    `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive(path)
        ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30"
        : "text-slate-300 hover:text-white hover:bg-slate-800/60"
    }`;

  return (
    <nav className="glass-nav sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center space-x-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
              <Ticket className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Stage<span className="gradient-text">Flow</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-1">
            {!isAuthenticated && (
              <>
                <Link to="/" className={linkClass("/")}>Home</Link>
                <Link to="/events" className={linkClass("/events")}>Events</Link>
              </>
            )}

            {isAuthenticated && !isAdmin && (
              <>
                <Link to="/" className={linkClass("/")}>Home</Link>
                <Link to="/events" className={linkClass("/events")}>Events</Link>
                <Link to="/my-bookings" className={linkClass("/my-bookings")}>My Bookings</Link>
                <Link to="/dashboard" className={linkClass("/dashboard")}>Dashboard</Link>
              </>
            )}

            {isAuthenticated && isAdmin && (
              <>
                <Link to="/admin" className={linkClass("/admin")}>
                  <span className="flex items-center space-x-1.5">
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Admin Dashboard</span>
                  </span>
                </Link>
                <Link to="/admin/events" className={linkClass("/admin/events")}>
                  <span className="flex items-center space-x-1.5">
                    <Calendar className="w-4 h-4" />
                    <span>Manage Events</span>
                  </span>
                </Link>
                <Link to="/admin/events/create" className={linkClass("/admin/events/create")}>
                  <span className="flex items-center space-x-1.5">
                    <PlusCircle className="w-4 h-4" />
                    <span>Create Event</span>
                  </span>
                </Link>
                <Link to="/admin/users" className={linkClass("/admin/users")}>
                  <span className="flex items-center space-x-1.5">
                    <UsersIcon className="w-4 h-4" />
                    <span>Users</span>
                  </span>
                </Link>
              </>
            )}
          </div>

          {/* Right Action Buttons / User Menu */}
          <div className="hidden md:flex items-center space-x-3">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="gradient-btn px-4 py-2 rounded-lg text-sm font-medium"
                >
                  Register
                </Link>
              </>
            ) : (
              <div className="flex items-center space-x-3 pl-3 border-l border-slate-800">
                <div className="flex items-center space-x-2 text-sm">
                  <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-semibold">
                    {user?.name ? user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-200 font-medium leading-tight">{user?.name || "User"}</span>
                    <span className="text-xs text-indigo-400 font-mono">{user?.role || "USER"}</span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-400 hover:text-white rounded-lg focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-card border-b border-slate-800 px-4 pt-2 pb-4 space-y-2">
          {!isAuthenticated && (
            <>
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className={`block ${linkClass("/")}`}>Home</Link>
              <Link to="/events" onClick={() => setMobileMenuOpen(false)} className={`block ${linkClass("/events")}`}>Events</Link>
              <div className="pt-2 border-t border-slate-800 flex flex-col space-y-2">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="w-full text-center py-2 text-slate-300">Login</Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="w-full text-center gradient-btn py-2 rounded-lg">Register</Link>
              </div>
            </>
          )}

          {isAuthenticated && !isAdmin && (
            <>
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className={`block ${linkClass("/")}`}>Home</Link>
              <Link to="/events" onClick={() => setMobileMenuOpen(false)} className={`block ${linkClass("/events")}`}>Events</Link>
              <Link to="/my-bookings" onClick={() => setMobileMenuOpen(false)} className={`block ${linkClass("/my-bookings")}`}>My Bookings</Link>
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className={`block ${linkClass("/dashboard")}`}>Dashboard</Link>
            </>
          )}

          {isAuthenticated && isAdmin && (
            <>
              <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className={`block ${linkClass("/admin")}`}>Admin Dashboard</Link>
              <Link to="/admin/events" onClick={() => setMobileMenuOpen(false)} className={`block ${linkClass("/admin/events")}`}>Manage Events</Link>
              <Link to="/admin/events/create" onClick={() => setMobileMenuOpen(false)} className={`block ${linkClass("/admin/events/create")}`}>Create Event</Link>
              <Link to="/admin/users" onClick={() => setMobileMenuOpen(false)} className={`block ${linkClass("/admin/users")}`}>Users</Link>
            </>
          )}

          {isAuthenticated && (
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-slate-200 text-sm font-medium">{user?.name}</span>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="flex items-center space-x-1 text-sm text-rose-400 hover:text-rose-300"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
