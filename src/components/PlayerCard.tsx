import React, { useState } from "react";
import { LookalikeResult, PlayerStats } from "../types";
import { Award, Zap, Compass, Shield, User, ArrowLeft, RotateCcw, Share2, ClipboardCheck, Sparkles } from "lucide-react";

interface PlayerCardProps {
  userImage: string;
  result: LookalikeResult;
  onReset: () => void;
}

export default function PlayerCard({ userImage, result, onReset }: PlayerCardProps) {
  const [copied, setCopied] = useState(false);

  const statsList = [
    { label: "PAC", value: result.stats.pace, desc: "Pace / Speed", icon: Zap },
    { label: "SHO", value: result.stats.shooting, desc: "Shooting / Accuracy", icon: TargetIcon },
    { label: "PAS", value: result.stats.passing, desc: "Passing / Vision", icon: Compass },
    { label: "DRI", value: result.stats.dribbling, desc: "Dribbling / Control", icon: Sparkles },
    { label: "DEF", value: result.stats.defending, desc: "Defending / Workrate", icon: Shield },
    { label: "PHY", value: result.stats.physical, desc: "Physical / Stamina", icon: Award },
  ];

  // Helper to determine rating color
  const getRatingColor = (percentage: number) => {
    if (percentage >= 85) return "text-amber-400";
    if (percentage >= 70) return "text-emerald-400";
    return "text-cyan-400";
  };

  const getPositionAbbreviation = (pos: string) => {
    switch (pos?.toLowerCase()) {
      case "forward": return "ST";
      case "midfielder": return "CAM";
      case "defender": return "CB";
      case "goalkeeper": return "GK";
      default: return "ST";
    }
  };

  // Simulated share matching details to clip board
  const handleShare = () => {
    const textToCopy = `⚽ I matched with ${result.playerName} (${result.resemblancePercentage}% match) on Football Lookalike Finder! 
    
🎯 Position: ${result.position} (${getPositionAbbreviation(result.position)})
🏢 Club: ${result.currentClub}
🌍 Nationality: ${result.nationality}
⚡ Playstyle Vibe: ${result.playerVibe}

Find your football twin at: ${window.location.origin}`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <div className="w-full flex flex-col gap-8 max-w-5xl mx-auto" id="lookalike-player-card-panel">
      {/* Back button action */}
      <div className="flex justify-between items-center">
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>SCAN ANOTHER</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-semibold text-xs rounded-xl font-display transition-all shadow-md shadow-emerald-500/15"
          >
            {copied ? (
              <>
                <ClipboardCheck className="w-4 h-4" />
                <span>SCOUT DATA COPIED</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>SHARE SCOUT CARD</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Grid Layout Container */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Side: FUT Trading Card (Spans 5 Columns) */}
        <div className="md:col-span-5 flex justify-center">
          <div className="relative w-80 h-[480px] bg-gradient-to-b from-amber-500 via-amber-400 to-yellow-600 rounded-3xl p-1 shadow-2xl flex flex-col overflow-hidden gold-glow group cursor-pointer hover:scale-[1.01] transition-transform duration-300">
            {/* Holographic reflection highlight overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-60 pointer-events-none transform -skew-x-12 translate-x-[-100%] group-hover:animate-[shimmer_2s_infinite]"></div>

            {/* Trading Card Inner Container */}
            <div className="w-full h-full bg-gradient-to-b from-[#131b2e] to-[#0a0d16] rounded-[22px] p-5 relative flex flex-col justify-between select-none">
              {/* Background texture line design */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(245,158,11,0.06)_1%,_transparent_60%)] pointer-events-none"></div>

              {/* Card Header stats */}
              <div className="flex justify-between items-start pt-2">
                {/* Rating score details */}
                <div className="flex flex-col items-center">
                  <span className="text-4xl font-display font-extrabold text-amber-400 leading-none">
                    {result.resemblancePercentage}
                  </span>
                  <span className="text-xs font-mono text-gray-500 font-bold tracking-wider mt-1">
                    MATCH
                  </span>
                  <span className="text-lg font-display font-black text-white/90 mt-1 uppercase tracking-wide">
                    {getPositionAbbreviation(result.position)}
                  </span>
                </div>

                {/* Country and Club Badge Placeholders */}
                <div className="flex flex-col items-end gap-2 text-right">
                  {/* National Flag Emblem */}
                  <span className="text-3xl filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]" title={result.nationality}>
                    {getFlagEmoji(result.nationality)}
                  </span>
                  <span className="text-[10px] font-mono text-gray-400 font-semibold max-w-[100px] truncate uppercase bg-white/5 py-0.5 px-2 rounded-full">
                    {result.nationality}
                  </span>
                </div>
              </div>

              {/* Card Central Visual - User's Live Face Masked Portrait */}
              <div className="flex justify-center my-1 relative">
                {/* Glowing ring frame */}
                <div className="w-36 h-36 rounded-full border-2 border-amber-400 p-1 flex items-center justify-center bg-black/45 relative shadow-lg shadow-amber-500/15 overflow-hidden">
                  <img
                    src={userImage}
                    alt="User Portrait"
                    className="w-full h-full object-cover rounded-full"
                  />
                  {/* Interactive digital scan lines */}
                  <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-amber-400/10 to-transparent pointer-events-none"></div>
                </div>

                {/* Soccer Position Overlay Badge */}
                <div className="absolute -bottom-1 bg-amber-400 text-[#090d16] text-[10px] font-display font-bold px-3 py-0.5 rounded-full z-10 shadow-md">
                  {result.playerVibe}
                </div>
              </div>

              {/* Player Title Branding */}
              <div className="text-center pt-2">
                <h4 className="text-xl font-display font-black text-white tracking-wide uppercase leading-none truncate">
                  {result.playerName}
                </h4>
                <p className="text-xs text-amber-400 font-mono font-medium tracking-tight mt-1 truncate">
                  🏢 {result.currentClub}
                </p>
              </div>

              {/* FUT Base stats matrix */}
              <div className="grid grid-cols-6 gap-x-1 gap-y-2 border-t border-white/5 pt-4 pb-1">
                {statsList.map((stat) => (
                  <div key={stat.label} className="flex flex-col items-center">
                    <span className="text-lg font-display font-extrabold text-white leading-none">
                      {stat.value}
                    </span>
                    <span className="text-[9px] font-mono text-gray-500 font-bold tracking-wider mt-1 uppercase">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Scouting Deep Analysis Report (Spans 7 Columns) */}
        <div className="md:col-span-7 space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-emerald-500/20 shadow-xl relative overflow-hidden">
            {/* Dynamic Corner indicator badge */}
            <div className="absolute top-0 right-0 bg-emerald-500/10 text-emerald-400 font-mono text-[9px] font-bold px-3 py-1 rounded-bl-xl border-l border-b border-emerald-500/15 tracking-wider">
              SCOUT REPORT
            </div>

            {/* Core match headline description */}
            <div className="mb-4">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest">
                Scouted Lookalike match
              </span>
              <h2 className="text-2xl font-display font-black text-white tracking-tight mt-1">
                YOUR SOCCER MATCH IS {result.playerName.toUpperCase()}!
              </h2>
            </div>

            {/* Quantitative Score Metrics */}
            <div className="flex flex-wrap items-center gap-6 py-4 border-y border-white/5 my-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full border-2 border-emerald-400/35 flex items-center justify-center bg-emerald-500/5">
                  <span className="text-lg font-display font-bold text-emerald-400">
                    {result.resemblancePercentage}%
                  </span>
                </div>
                <div>
                  <h4 className="text-xs text-gray-400 font-mono uppercase">Facial Match Rating</h4>
                  <p className="text-sm text-white font-medium">World-Class Similarity</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full border-2 border-amber-400/35 flex items-center justify-center bg-amber-500/5">
                  {React.createElement(getPositionIcon(result.position), {
                    className: "w-5 h-5 text-amber-400",
                  })}
                </div>
                <div>
                  <h4 className="text-xs text-gray-400 font-mono uppercase">Assigned Role</h4>
                  <p className="text-sm text-white font-medium">{result.position}</p>
                </div>
              </div>
            </div>

            {/* Deep Scouting Analysis Reasoning paragraph */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">
                Scout Reasoning & Observation
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed font-sans bg-white/[0.02] p-4 rounded-xl border border-white/5">
                {result.matchReasoning}
              </p>
            </div>

            {/* Highlighted shared visual facial features */}
            <div className="mt-5 space-y-3">
              <h3 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">
                Identified Visual Overlaps
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {result.sharedFeatures.map((feat, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-3 py-2 bg-emerald-500/5 rounded-xl border border-emerald-500/10 text-xs font-mono text-emerald-400/90"
                  >
                    <svg
                      className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="3"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Deep Performance Stats Bars Section */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
            <h3 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">
              Aura & Character Player Attributes
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {statsList.map((stat) => {
                const StatIcon = stat.icon;
                return (
                  <div key={stat.label} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <div className="flex items-center gap-1.5 text-gray-400">
                        <StatIcon className="w-3.5 h-3.5 text-amber-400" />
                        <span>{stat.desc}</span>
                      </div>
                      <span className="text-white font-bold">{stat.value}</span>
                    </div>

                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full"
                        style={{ width: `${stat.value}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Fun Fact quote */}
            <div className="border-t border-white/5 pt-4 mt-2">
              <span className="text-[10px] font-mono text-amber-400/80 font-bold uppercase tracking-wider block mb-1">
                🏆 CAREER INSIGHT & TRIVIA
              </span>
              <p className="text-xs text-gray-400 italic font-sans leading-relaxed">
                "{result.funFact}"
              </p>
            </div>
          </div>

          {/* Alternative scouting matches */}
          <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-4">
            <h3 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">
              Alternative Scout Scenarios
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {result.alternativeMatches.map((alt, index) => (
                <div
                  key={index}
                  className="p-3 bg-white/[0.02] border border-white/5 hover:border-emerald-500/20 rounded-xl flex flex-col gap-1 transition-all"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-display font-bold text-white text-sm">
                      {alt.playerName}
                    </span>
                    <span className="font-mono text-xs text-emerald-400/90 font-bold bg-emerald-500/5 px-2 py-0.5 rounded-full">
                      {alt.resemblancePercentage}% match
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
                    {alt.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Utility icon for custom targeting
function TargetIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

// Helper to determine the aesthetic position icon
function getPositionIcon(position: string) {
  switch (position?.toLowerCase()) {
    case "goalkeeper":
      return Shield;
    case "defender":
      return Shield;
    case "midfielder":
      return Compass;
    case "forward":
    default:
      return Zap;
  }
}

// Basic lookup containing flag emoji for common soccer nationalities
function getFlagEmoji(country: string): string {
  const flags: Record<string, string> = {
    argentina: "🇦🇷",
    brazil: "🇧🇷",
    portugal: "🇵🇹",
    france: "🇫🇷",
    england: "🇬🇧",
    spain: "🇪🇸",
    germany: "🇩🇪",
    italy: "🇮🇹",
    belgium: "🇧🇪",
    croatia: "🇭🇷",
    urugay: "🇺🇾",
    senegal: "🇸🇳",
    usa: "🇺🇸",
    canada: "🇨🇦",
    mexico: "🇲🇽",
    japan: "🇯🇵",
    "south korea": "🇰🇷",
    morocco: "🇲🇦",
    egypt: "🇪🇬",
    netherlands: "🇳🇱",
    norway: "🇳🇴",
    sweden: "🇸🇪",
    colombia: "🇨🇴",
    chile: "🇨🇱",
    poland: "🇵🇱",
    algeria: "🇩🇿",
    austria: "🇦🇹",
    australia: "🇦🇺",
    ukraine: "🇺🇦",
    nigeria: "🇳🇬",
    ghana: "🇬🇭",
    cameroon: "🇨🇲",
  };

  const lookup = country?.toLowerCase().trim();
  if (flags[lookup]) return flags[lookup];

  for (const [key, value] of Object.entries(flags)) {
    if (lookup?.includes(key)) return value;
  }

  // fallback generic flag
  return "🏳️";
}
