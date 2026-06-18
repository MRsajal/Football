import React from "react";
import { HistoryEntry } from "../types";
import { Trash2, History, TrendingUp } from "lucide-react";

interface MatchHistoryProps {
  history: HistoryEntry[];
  onSelectEntry: (entry: HistoryEntry) => void;
  onClearHistory: () => void;
}

export default function MatchHistory({ history, onSelectEntry, onClearHistory }: MatchHistoryProps) {
  if (history.length === 0) return null;

  return (
    <div className="w-full max-w-5xl mx-auto mt-16 space-y-6" id="scouting-history-panel">
      {/* Title Header */}
      <div className="flex justify-between items-center border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-amber-400" />
          <h3 className="font-display font-semibold text-white tracking-wide text-lg">
            Scouting Cabin Files
          </h3>
          <span className="bg-white/5 text-gray-400 text-[10px] font-mono px-2 py-0.5 rounded-full font-bold">
            {history.length}
          </span>
        </div>

        <button
          onClick={onClearHistory}
          className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 font-mono transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          <span>SHRED FILES</span>
        </button>
      </div>

      {/* History Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {history.map((entry) => (
          <div
            key={entry.id}
            onClick={() => onSelectEntry(entry)}
            className="group relative flex items-center gap-4 bg-[#0a0f1d]/75 hover:bg-[#0f172a] border border-white/5 hover:border-emerald-500/20 p-3 rounded-2xl cursor-pointer transition-all hover:scale-[1.01]"
          >
            {/* User image thumbnail */}
            <div className="relative w-12 h-12 rounded-full overflow-hidden border border-white/10 shrink-0">
              <img
                src={entry.userImage}
                alt="Me Thumbnail"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
            </div>

            {/* Match labels */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <h4 className="text-sm font-semibold font-display text-white truncate leading-snug">
                  {entry.result.playerName}
                </h4>
                <span className="text-xs font-bold font-mono text-emerald-400 shrink-0 bg-emerald-500/5 px-1.5 py-0.5 rounded-full">
                  {entry.result.resemblancePercentage}%
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-mono truncate mt-0.5">
                {entry.result.position} • {entry.result.currentClub}
              </p>
              <span className="text-[9px] text-gray-500 font-mono tracking-wider block mt-1">
                {entry.timestamp}
              </span>
            </div>

            {/* Micro Hover indicator */}
            <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity">
              <TrendingUp className="w-4 h-4 text-emerald-500/60" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
