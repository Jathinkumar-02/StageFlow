import React from "react";
import { Ticket, Sparkles, Shield, Cpu } from "lucide-react";

export const StageFlowLogo = ({ size = "lg", showSubtitle = true, badgeText = "Microservices Platform" }) => {
  const isLarge = size === "lg";

  return (
    <div className="flex flex-col items-center text-center space-y-3">
      {/* Brand Icon Emblem */}
      <div className="relative group">
        <div className="absolute -inset-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-3xl blur-md opacity-75 group-hover:opacity-100 transition duration-300"></div>
        <div className={`relative ${isLarge ? "w-16 h-16" : "w-12 h-12"} rounded-2xl bg-slate-900 border border-slate-700/80 flex items-center justify-center shadow-2xl`}>
          {/* Custom SVG Stage & Flow Emblem */}
          <svg
            className={`${isLarge ? "w-9 h-9" : "w-7 h-7"} text-indigo-400 drop-shadow-[0_0_12px_rgba(99,102,241,0.6)]`}
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Stage Arc Lights */}
            <path
              d="M6 26C8 16 14 10 24 10"
              stroke="url(#sf-grad-1)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M12 28C14 20 18 15 26 15"
              stroke="url(#sf-grad-2)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Ticket Flow Geometry */}
            <rect
              x="14"
              y="13"
              width="17"
              height="16"
              rx="4"
              transform="rotate(12 14 13)"
              fill="#1e1b4b"
              stroke="url(#sf-grad-3)"
              strokeWidth="2"
            />
            {/* Center Star / Ticket Notch */}
            <circle cx="21" cy="22" r="2.5" fill="#a855f7" />
            <path
              d="M18 20L24 24"
              stroke="#38bdf8"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            <defs>
              <linearGradient id="sf-grad-1" x1="6" y1="18" x2="24" y2="10" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6366f1" />
                <stop offset="1" stopColor="#ec4899" />
              </linearGradient>
              <linearGradient id="sf-grad-2" x1="12" y1="21" x2="26" y2="15" gradientUnits="userSpaceOnUse">
                <stop stopColor="#38bdf8" />
                <stop offset="1" stopColor="#818cf8" />
              </linearGradient>
              <linearGradient id="sf-grad-3" x1="14" y1="13" x2="31" y2="29" gradientUnits="userSpaceOnUse">
                <stop stopColor="#a855f7" />
                <stop offset="1" stopColor="#6366f1" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* Brand Title */}
      <div>
        <h1 className={`${isLarge ? "text-3xl" : "text-2xl"} font-black tracking-tight text-white`}>
          Stage<span className="gradient-text">Flow</span>
        </h1>
        {showSubtitle && (
          <p className="text-slate-400 text-xs mt-1 font-medium">
            Event Ticketing & Capacity Management System
          </p>
        )}
      </div>

      {/* Architecture / Status Badge */}
      {badgeText && (
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-900/90 border border-indigo-500/30 text-[11px] font-semibold text-indigo-300 shadow-inner">
          <Sparkles className="w-3 h-3 text-indigo-400 animate-pulse" />
          <span>{badgeText}</span>
        </div>
      )}
    </div>
  );
};

export default StageFlowLogo;
