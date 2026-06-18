import React, { useState, useEffect } from "react";
import { LookalikeResult, HistoryEntry } from "./types";
import CameraCapture from "./components/CameraCapture";
import UploadPane from "./components/UploadPane";
import PlayerCard from "./components/PlayerCard";
import MatchHistory from "./components/MatchHistory";
import { User, Shield, Compass, Camera, Brain, Activity, Trash2, Award } from "lucide-react";

const scoutingSteps = [
  "Booting football stadium scan systems...",
  "Locking in visual geometric facials...",
  "Analyzing eye depth and jaw density metrics...",
  "Querying global players & active soccer databases...",
  "Synthesizing similarity match scores...",
  "Synthesizing high-tier chemistry statistics...",
  "Drafting tailored trading card profile...",
];

export default function App() {
  const [userImage, setUserImage] = useState<string | null>(null);
  const [result, setResult] = useState<LookalikeResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStepIndex, setScanStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [hasCamera, setHasCamera] = useState(true);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Detect camera stream capability on mount
  useEffect(() => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setHasCamera(false);
    }

    // Load matches history
    try {
      const cached = localStorage.getItem("FOOTBALL_LOOKALIKES_HIST");
      if (cached) {
        setHistory(JSON.parse(cached));
      }
    } catch (e) {
      console.error("Failed to load historical scans", e);
    }
  }, []);

  // Cycle scanning step messages beautifully
  useEffect(() => {
    if (!isScanning) return;

    setScanStepIndex(0);
    const interval = setInterval(() => {
      setScanStepIndex((prev) => {
        if (prev < scoutingSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1200);

    return () => clearInterval(interval);
  }, [isScanning]);

  // Handle Photo input (Captured or Uploaded)
  const handlePhotoSelected = async (base64Image: string) => {
    setUserImage(base64Image);
    setCameraOpen(false);
    setIsScanning(true);
    setError(null);

    try {
      // Call our custom /api/lookalike endpoint
      const response = await fetch("/api/lookalike", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: base64Image }),
      });

      if (!response.ok) {
        const errPayload = await response.json().catch(() => ({}));
        throw new Error(errPayload.error || "The matching engine failed to resolve. Check details.");
      }

      const matchingResult: LookalikeResult = await response.json();
      setResult(matchingResult);

      // Save to localStorage history
      const newEntry: HistoryEntry = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Math.random()),
        timestamp: new Date().toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }),
        userImage: base64Image,
        result: matchingResult,
      };

      const updatedHistory = [newEntry, ...history].slice(0, 15); // Maintain max 15 records
      setHistory(updatedHistory);
      localStorage.setItem("FOOTBALL_LOOKALIKES_HIST", JSON.stringify(updatedHistory));

    } catch (err: any) {
      console.error(err);
      setError(err?.message || "An unexpected issue occurred while finding lookalikes.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleSelectHistory = (entry: HistoryEntry) => {
    setUserImage(entry.userImage);
    setResult(entry.result);
    setError(null);
  };

  const handleClearHistory = () => {
    if (confirm("Are you sure you want to clear your scouting history files?")) {
      setHistory([]);
      localStorage.removeItem("FOOTBALL_LOOKALIKES_HIST");
    }
  };

  const handleReset = () => {
    setUserImage(null);
    setResult(null);
    setError(null);
    setIsScanning(false);
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-gray-100 flex flex-col font-sans transition-colors duration-300">
      
      {/* Sporty Minimal Layout Header */}
      <header className="border-b border-white/5 bg-[#0a0f1d]/85 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={handleReset}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-emerald-400 p-0.5 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <div className="w-full h-full bg-[#0a0f1d] rounded-[10px] flex items-center justify-center">
                <span className="text-xl">⚽</span>
              </div>
            </div>
            <div>
              <h1 className="font-display font-extrabold text-white tracking-tight uppercase leading-none text-base">
                FootyMatch
              </h1>
              <span className="text-[9px] font-mono font-semibold text-emerald-400 tracking-widest mt-0.5 block">
                SCOUT IDENTIFIER
              </span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-4 text-xs font-mono text-gray-400 bg-white/5 py-1.5 px-3 rounded-full border border-white/5">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
              <span>LIVE CLOTHING SCOUT</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Error Notification Bar */}
        {error && (
          <div className="mb-8 p-4 bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm font-mono rounded-xl flex flex-col gap-1 max-w-lg mx-auto">
            <span className="font-bold flex items-center gap-2 text-rose-400">
              ⚠️ SCOUT ANALYTICS REJECTED
            </span>
            <span className="text-xs leading-relaxed">{error}</span>
            <button
              onClick={handleReset}
              className="mt-3 text-xs w-fit bg-rose-500 hover:bg-rose-600 text-white font-semibold py-1.5 px-3.5 rounded-lg font-display transition-colors"
            >
              TRY AGAIN
            </button>
          </div>
        )}

        {/* 1. SCALABLE RADAR MATRIX LOG/SCANNING STATE */}
        {isScanning && (
          <div className="flex flex-col items-center justify-center py-16 text-center max-w-lg mx-auto space-y-10" id="scanning-indicator-view">
            <div className="relative">
              {/* Outer soccer stadium pitch circular radar glowing lines */}
              <div className="w-64 h-64 rounded-full border-2 border-emerald-500/20 flex items-center justify-center p-3 relative pulse-stadium">
                <div className="w-full h-full rounded-full border border-emerald-500/30 flex items-center justify-center p-4 relative">
                  
                  {/* Photo frame cutout with oscillating scanner line */}
                  <div className="w-full h-full rounded-full overflow-hidden relative border-2 border-emerald-400/70 p-1 bg-black/40">
                    {userImage && (
                      <img
                        src={userImage}
                        alt="Scanning Face"
                        className="w-full h-full object-cover rounded-full"
                      />
                    )}
                    {/* Glowing Scanner Line */}
                    <div className="scanner-line"></div>
                  </div>

                </div>
              </div>

              {/* Orbital stats floating nodes */}
              <div className="absolute top-0 -left-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono px-3 py-1 rounded-full flex items-center gap-1.5 backdrop-blur-sm shadow-md">
                <Brain className="w-3.5 h-3.5 shrink-0" />
                <span>Facial Vectors</span>
              </div>

              <div className="absolute bottom-6 -right-8 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono px-3 py-1 rounded-full flex items-center gap-1.5 backdrop-blur-sm shadow-md">
                <Activity className="w-3.5 h-3.5 shrink-0 animate-pulse" />
                <span>Attribute Matching</span>
              </div>
            </div>

            {/* Stepped Text Update Indicators */}
            <div className="space-y-2">
              <h3 className="font-display text-xl font-bold text-white tracking-wide uppercase">
                SCATTER MATRIX ANALYTICS
              </h3>
              <p className="text-gray-400 font-mono text-xs w-72 mx-auto leading-relaxed h-12 flex items-center justify-center">
                {scoutingSteps[scanStepIndex]}
              </p>
            </div>
          </div>
        )}

        {/* 2. RESULTS VIEW PRESENTATION CARDS */}
        {!isScanning && result && userImage && (
          <PlayerCard userImage={userImage} result={result} onReset={handleReset} />
        )}

        {/* 3. DEFAULT INITIAL DIRECT PHOTO TAKE / DROP PANELS */}
        {!isScanning && !result && (
          <div className="space-y-12 animate-fade-in">
            
            {/* Elegant Header pitch description */}
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/5 border border-emerald-500/15 py-1 px-4 rounded-full tracking-widest uppercase">
                Twin Face Scouting Tool
              </span>
              <h2 className="font-display font-black text-4xl sm:text-5xl text-white tracking-tight uppercase leading-tight pt-2">
                Scan Your Face.<br />Meet Your Football twin.
              </h2>
              <p className="text-gray-400 font-sans text-sm sm:text-base leading-relaxed max-w-lg mx-auto">
                Discover your closest styling lookalike in professional football, customized with visual attributes, scouting analysis, and a personalized trading card.
              </p>
            </div>

            {/* Photo Entry Panels */}
            <UploadPane
              onPhotoSelected={handlePhotoSelected}
              onLaunchCamera={() => setCameraOpen(true)}
              hasCameraSupport={hasCamera}
            />

            {/* Micro details about safety */}
            <p className="text-[10px] font-mono text-gray-500 text-center uppercase tracking-wider max-w-[400px] mx-auto leading-relaxed">
              * Your photo of choice is processed server-side with Gemini and is private. We never store uploaded portraits in permanent databases.
            </p>

            {/* Local Storage historic files */}
            <MatchHistory
              history={history}
              onSelectEntry={handleSelectHistory}
              onClearHistory={handleClearHistory}
            />

          </div>
        )}

        {/* Inline Camera Overlay portal */}
        {cameraOpen && (
          <CameraCapture
            onCapture={handlePhotoSelected}
            onClose={() => setCameraOpen(false)}
          />
        )}

      </main>

      {/* Pitch Grass border accents */}
      <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-600 block shrink-0"></div>

      {/* Stadium humble footer */}
      <footer className="bg-[#05080f] py-6 border-t border-white/5 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-gray-500 text-xs font-mono uppercase tracking-wide">
            FootyMatch Twin Scout © 2026
          </div>
          <div className="text-[10px] text-gray-500 font-mono text-center sm:text-right uppercase tracking-wider">
            FACIAL ANALYTICS OPERATING VIA GEMINI 3.5 FLASH • PRIVATE ENGINE
          </div>
        </div>
      </footer>

    </div>
  );
}
