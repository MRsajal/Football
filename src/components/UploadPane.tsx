import React, { useState, useRef } from "react";
import { Upload, Camera, AlertCircle, Image as ImageIcon } from "lucide-react";

interface UploadPaneProps {
  onPhotoSelected: (base64Image: string) => void;
  onLaunchCamera: () => void;
  hasCameraSupport: boolean;
}

export default function UploadPane({ onPhotoSelected, onLaunchCamera, hasCameraSupport }: UploadPaneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const processFile = (file: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WEBP).");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setError("Image size exceeds limit (Max: 8MB). Please upload a smaller image.");
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onPhotoSelected(reader.result);
      } else {
        setError("Error parsing image. Please try again.");
      }
    };
    reader.onerror = () => {
      setError("Error reading file.");
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="w-full flex flex-col items-center max-w-lg mx-auto">
      {/* Upload Zone */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
        className={`w-full relative py-12 px-6 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${
          isDragActive
            ? "border-emerald-400 bg-emerald-500/10 scale-[1.02]"
            : "border-gray-700 bg-[#0f172a]/60 hover:bg-[#0f172a]/80 hover:border-emerald-500/40"
        }`}
        id="image-dropzone-panel"
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*"
          onChange={handleChange}
        />

        <div className="p-4 rounded-full bg-emerald-500/10 mb-4 transition-transform border border-emerald-500/10 group-hover:scale-110">
          <Upload className="w-8 h-8 text-emerald-400" />
        </div>

        <h3 className="text-white font-display font-semibold tracking-wide text-center mb-1">
          Drag & Drop your selfie
        </h3>
        <p className="text-xs text-gray-400 font-mono text-center max-w-[280px]">
          Supports JPG, PNG or WEBP (Max 8MB) or click to browse files
        </p>
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 text-rose-400 bg-rose-500/10 px-4 py-2.5 rounded-xl border border-rose-500/20 text-xs font-mono w-full">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Camera shortcut option */}
      {hasCameraSupport && (
        <div className="w-full flex items-center justify-center mt-6">
          <div className="flex items-center gap-4 w-full">
            <div className="h-px bg-white/10 flex-1"></div>
            <span className="text-xs font-mono text-gray-500 tracking-wider">OR</span>
            <div className="h-px bg-white/10 flex-1"></div>
          </div>
        </div>
      )}

      {hasCameraSupport && (
        <button
          onClick={onLaunchCamera}
          className="mt-6 flex items-center justify-center gap-2.5 w-full py-3.5 bg-gradient-to-r from-emerald-500/10 to-green-500/10 hover:from-emerald-500/20 hover:to-green-500/20 text-emerald-400 border border-emerald-500/30 font-semibold rounded-xl font-display uppercase tracking-wider text-xs active:scale-[0.98] transition-all"
          id="launch-scouting-cam-btn"
        >
          <Camera className="w-4 h-4" />
          <span>Launch Scouting Camera</span>
        </button>
      )}
    </div>
  );
}
