import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import StageFlowLogo from "../components/StageFlowLogo";
import {
  User,
  Mail,
  Lock,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  Ticket,
  Zap,
  Server,
  Sparkles
} from "lucide-react";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "USER", // "USER" or "ADMIN"
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleSelect = (selectedRole) => {
    setFormData({ ...formData, role: selectedRole });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim();
    const { password, confirmPassword, role } = formData;

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      setError("All fields are required.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password and Confirm Password do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // POST /api/auth/register supports creating USER or ADMIN account
      await registerUser({
        name: cleanName,
        email: cleanEmail,
        password,
        role: role || "USER",
      });
      setSuccess(true);
      setTimeout(() => {
        navigate("/login");
      }, 1800);
    } catch (err) {
      console.error("Registration failed", err);
      if (!err.response) {
        setError("Server unavailable. Please check API Gateway status on port 8080.");
      } else {
        setError(err.response?.data?.message || "Registration failed. Email might already exist.");
      }
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = formData.role === "ADMIN";

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg space-y-6">
        {/* Header with StageFlow Logo */}
        <StageFlowLogo size="lg" badgeText="Registration • RBAC Enabled" />

        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6 shadow-2xl border border-slate-800">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-extrabold text-slate-100">
              Create your account
            </h2>
            <p className="text-slate-400 text-xs">
              Select your role to get started with StageFlow
            </p>
          </div>

          {/* Account Role Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 block">
              Account Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              {/* Attendee Card */}
              <button
                type="button"
                onClick={() => handleRoleSelect("USER")}
                className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                  !isAdmin
                    ? "bg-indigo-600/20 border-indigo-500/80 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-400"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${!isAdmin ? "bg-indigo-500 text-white" : "bg-slate-800 text-slate-400"}`}>
                    <Ticket className="w-4 h-4" />
                  </div>
                  {!isAdmin && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300">Active</span>}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-100">Attendee</div>
                  <div className="text-[11px] text-slate-400 leading-tight">Book seats & view tickets</div>
                </div>
              </button>

              {/* Admin Card */}
              <button
                type="button"
                onClick={() => handleRoleSelect("ADMIN")}
                className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-2 ${
                  isAdmin
                    ? "bg-purple-600/25 border-purple-500/90 shadow-lg shadow-purple-500/15 ring-1 ring-purple-500"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-400"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isAdmin ? "bg-purple-500 text-white" : "bg-slate-800 text-slate-400"}`}>
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  {isAdmin && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-300">Active</span>}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-100">Administrator</div>
                  <div className="text-[11px] text-slate-400 leading-tight">Create events & generate seats</div>
                </div>
              </button>
            </div>
          </div>

          {/* Role Information Banner */}
          {isAdmin ? (
            <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-xl text-xs text-purple-300 flex items-start space-x-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 text-purple-400 mt-0.5" />
              <div>
                <span className="font-semibold text-purple-200">Admin Privileges:</span> This account will have full access to create & manage events, generate seat matrices, and monitor capacity.
              </div>
            </div>
          ) : (
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-xs text-indigo-300 flex items-start space-x-2.5">
              <Ticket className="w-4 h-4 shrink-0 text-indigo-400 mt-0.5" />
              <div>
                <span className="font-semibold text-indigo-200">Attendee Access:</span> Browse upcoming concerts and events, select interactive seats, and manage your confirmed reservations.
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div role="status" className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{isAdmin ? "Admin account" : "User account"} created successfully! Redirecting to login...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="register-name" className="text-xs font-semibold text-slate-300 block">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="register-name"
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={isAdmin ? "e.g. Stage Admin" : "e.g. Alex Johnson"}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-email" className="text-xs font-semibold text-slate-300 block">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="register-email"
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={isAdmin ? "admin.lead@stageflow.com" : "alex.johnson@example.com"}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="register-password" className="text-xs font-semibold text-slate-300 block">
                  Password (min 6 chars)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="register-confirmPassword" className="text-xs font-semibold text-slate-300 block">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="register-confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    required
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || success}
              className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center space-x-2 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transition-all ${
                isAdmin
                  ? "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-600/25"
                  : "gradient-btn"
              }`}
            >
              {loading ? (
                <span>Registering {isAdmin ? "Administrator" : "Account"}...</span>
              ) : (
                <>
                  {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                  <span>{isAdmin ? "Create Administrator Account" : "Create Attendee Account"}</span>
                </>
              )}
            </button>
          </form>

          {/* Relevant Trust & Architecture Badges */}
          <div className="pt-4 border-t border-slate-800/80">
            <div className="text-[11px] text-slate-400 text-center mb-2.5 font-medium">
              Enterprise Microservice Features
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/60 flex flex-col items-center space-y-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[10px] text-slate-300 font-semibold leading-tight">JWT Security</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/60 flex flex-col items-center space-y-1">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[10px] text-slate-300 font-semibold leading-tight">Live Seats</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/60 flex flex-col items-center space-y-1">
                <Server className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-[10px] text-slate-300 font-semibold leading-tight">Eureka Mesh</span>
              </div>
            </div>
          </div>

          <div className="text-center pt-2 text-xs text-slate-400">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold underline">
              Login here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
