import React from "react";
import { Link } from "react-router-dom";
import { Ticket, Layers, Cpu, Globe } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-md">
                <Ticket className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                Stage<span className="gradient-text">Flow</span>
              </span>
            </div>
            <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
              StageFlow is a state-of-the-art microservices-based event ticketing and real-time capacity management platform for modern venues.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-slate-400 hover:text-indigo-400 transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/events" className="text-slate-400 hover:text-indigo-400 transition-colors">Browse Events</Link>
              </li>
              <li>
                <Link to="/login" className="text-slate-400 hover:text-indigo-400 transition-colors">Login / Portal</Link>
              </li>
              <li>
                <Link to="/register" className="text-slate-400 hover:text-indigo-400 transition-colors">Register Account</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">System</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center space-x-2">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                <span>Spring Boot Microservices</span>
              </li>
              <li className="flex items-center space-x-2">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                <span>Spring Cloud API Gateway</span>
              </li>
              <li className="flex items-center space-x-2">
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                <span>Vite + React + Tailwind CSS</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-900 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 space-y-4 sm:space-y-0">
          <p>© {new Date().getFullYear()} StageFlow Event Ticketing System. Final Year Project.</p>
          <div className="flex items-center space-x-1">
            <span>Built with React & Microservices Architecture</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
