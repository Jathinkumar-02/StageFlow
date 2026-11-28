import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

const ErrorMessage = ({ message = "Something went wrong. Please try again.", onRetry }) => {
  return (
    <div className="glass-card border-rose-500/30 p-6 rounded-2xl max-w-xl mx-auto my-8 text-center space-y-4">
      <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-slate-100">Unable to Complete Request</h3>
        <p className="text-slate-400 text-sm mt-1">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
