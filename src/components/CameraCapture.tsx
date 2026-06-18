import React, { useRef, useState, useEffect } from "react";
import { Camera, RefreshCw, X, AlertCircle } from "lucide-react";

interface CameraCaptureProps {
  onCapture: (imageAsBase64: string) => void;
  onClose: () => void;
}

export default function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [permissionState, setPermissionState] = useState<"pending" | "granted" | "denied">("pending");
  const [errorMessage, setErrorMessage] = useState("");
  const [countdown, setCountdown] = useState<number | null>(null);

  // Initialize camera stream
  useEffect(() => {
    async function startCamera() {
      try {
        setPermissionState("pending");
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: "user",
          },
          audio: false,
        });

        streamRef.current = stream;
        setPermissionState("granted");

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err: any) {
        console.error("Camera launch failure:", err);
        setPermissionState("denied");
        setErrorMessage(
          err.message ||
            "Could not access your camera. Please verify device permissions or try uploading a picture directly."
        );
      }
    }

    startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const triggerCapture = () => {
    // 3 seconds visual countdown before photo capture
    setCountdown(3);
  };

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      capturePhoto();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown(countdown - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  const capturePhoto = () => {
    if (!videoRef.current) return;

    try {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Mirror the canvas horizontal to match mirrored video preview
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        onCapture(dataUrl);
      }
    } catch (e: any) {
      console.error("Capture screenshot failure", e);
      setErrorMessage("Could not capture standard photo. Try uploading.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#090d16]/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-[#0f172a] border border-emerald-500/30 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-black/35">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-400" />
            <h3 className="font-display font-semibold text-white tracking-wide text-lg">
              Scouting Camera
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
            id="close-camera-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewfinder Area */}
        <div className="relative aspect-[4/3] w-full bg-black/60 flex items-center justify-center overflow-hidden">
          {permissionState === "pending" && (
            <div className="flex flex-col items-center gap-3">
              <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
              <p className="text-gray-400 text-sm font-mono">Initializing lens stream...</p>
            </div>
          )}

          {permissionState === "denied" && (
            <div className="p-8 text-center max-w-sm flex flex-col items-center gap-3">
              <AlertCircle className="w-12 h-12 text-red-400" />
              <h4 className="text-white font-medium font-display">Camera Access Denied</h4>
              <p className="text-xs text-gray-400 leading-relaxed font-mono">
                {errorMessage}
              </p>
              <button
                onClick={onClose}
                className="mt-4 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-semibold rounded-lg font-display transition-colors"
              >
                Go to Upload
              </button>
            </div>
          )}

          {permissionState === "granted" && (
            <>
              {/* MIRRORED VIEW FOR SELFIE INTUITION */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover scale-x-[-1]"
              />

              {/* Viewfinder Graticules / HUD */}
              <div className="absolute inset-4 border border-emerald-500/20 pointer-events-none rounded-lg flex items-center justify-center">
                {/* Crosshair */}
                <div className="w-6 h-6 border-t border-l border-emerald-400/50 absolute top-0 left-0"></div>
                <div className="w-6 h-6 border-t border-r border-emerald-400/50 absolute top-0 right-0"></div>
                <div className="w-6 h-6 border-b border-l border-emerald-400/50 absolute bottom-0 left-0"></div>
                <div className="w-6 h-6 border-b border-r border-emerald-400/50 absolute bottom-0 right-0"></div>

                <div className="w-1.5 h-1.5 bg-emerald-400/70 rounded-full"></div>

                {/* Tracking Face Overlay Box Mock */}
                <div className="w-48 h-48 border border-dashed border-emerald-400/40 rounded-full flex items-center justify-center">
                  <span className="text-[10px] font-mono text-emerald-400/60 bg-black/50 px-2 py-0.5 rounded backdrop-blur-sm">
                    ALIGN FACE
                  </span>
                </div>
              </div>

              {/* Countdown overlay */}
              {countdown !== null && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
                  <span className="text-8xl font-display font-extrabold text-amber-400 drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] animate-ping">
                    {countdown}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-5 bg-black/40 flex justify-center border-t border-white/5">
          {permissionState === "granted" && (
            <button
              onClick={triggerCapture}
              disabled={countdown !== null}
              className="flex items-center gap-2.5 px-6 py-3 bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-600 hover:to-green-500 text-black font-semibold rounded-xl font-display shadow-lg shadow-emerald-500/20 active:scale-95 transition-all disabled:opacity-50"
              id="capture-photo-btn"
            >
              <Camera className="w-5 h-5 text-black" />
              <span>{countdown !== null ? "Get Ready!" : "Scan Face"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
