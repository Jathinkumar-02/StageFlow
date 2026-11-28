import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { loginUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import StageFlowLogo from "../components/StageFlowLogo";
import {
  Ticket,
  Mail,
  Lock,
  LogIn,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  Zap,
  Server,
  UserCheck
} from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError("Please fill in both email and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Response expected: { token, userId, name, email, role, tokenType }
      const data = await loginUser({ email: cleanEmail, password });
      
      login(data);

      const resolvedRole = (data.role || "").replace(/^ROLE_/, "").toUpperCase();
      
      // Determine safe redirect target: Never send standard USER to an admin route
      const fromPath = location.state?.from?.pathname;
      let redirectPath = "/dashboard";
      if (resolvedRole === "ADMIN") {
        redirectPath = fromPath || "/admin";
      } else {
        if (fromPath && !fromPath.startsWith("/admin")) {
          redirectPath = fromPath;
        } else {
          redirectPath = "/dashboard";
        }
      }

      navigate(redirectPath, { replace: true });
    } catch (err) {
      console.error("Login failed", err);
      if (!err.response) {
        setError("Server unavailable. Please ensure API Gateway is running on port 8080.");
      } else if (err.response.status === 401 || err.response.status === 400) {
        setError("Invalid email or password. Please check your credentials.");
      } else {
        setError(err.response?.data?.message || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");
  };

  return (
    <div className="min-h-[85vh] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        {/* Header with StageFlow Logo */}
        <StageFlowLogo size="lg" badgeText="Secure JWT Login" />

        <div className="glass-card p-6 sm:p-8 rounded-3xl space-y-6 shadow-2xl border border-slate-800">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-extrabold text-slate-100">Welcome Back</h2>
            <p className="text-slate-400 text-xs">
              Log in to access your event passes or administration panel
            </p>
          </div>

          {error && (
            <div role="alert" className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-xs font-semibold text-slate-300 block">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold text-slate-300 block">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            <button
              type="submit"
              disabled={loading}
              className="gradient-btn w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center space-x-2 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span>Verifying credentials...</span>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Login to Account</span>
                </>
              )}
            </button>
          </form>

          {/* Quick-Fill Demo Credentials (Convenient for Reviewers) */}
          <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-2">
            <div className="text-[11px] font-semibold text-slate-400 flex items-center justify-between">
              <span>Quick Demo Accounts:</span>
              <span className="text-[10px] text-slate-400">Click to autofill</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDemoFill("admin@stageflow.com", "admin123")}
                className="px-2.5 py-1.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-[11px] font-bold text-purple-300 flex items-center justify-center space-x-1.5 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                <span>Admin Demo</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill("testuser@stageflow.com", "password123")}
                className="px-2.5 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-[11px] font-bold text-indigo-300 flex items-center justify-center space-x-1.5 transition-colors"
              >
                <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span>User Demo</span>
              </button>
            </div>
          </div>

          {/* Platform Trust & Technology Logos */}
          <div className="pt-2 border-t border-slate-800/80">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-xl bg-slate-900/40 border border-slate-800/40 flex flex-col items-center space-y-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[10px] text-slate-300 font-semibold leading-tight">Role Auth</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/40 border border-slate-800/40 flex flex-col items-center space-y-1">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[10px] text-slate-300 font-semibold leading-tight">Fast Lock</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/40 border border-slate-800/40 flex flex-col items-center space-y-1">
                <Server className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-[10px] text-slate-300 font-semibold leading-tight">Cloud Mesh</span>
              </div>
            </div>
          </div>

          <div className="text-center pt-1 text-xs text-slate-400">
            Don't have an account?{" "}
            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-semibold underline">
              Register here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
