import { useState, useRef } from "react";
import { Camera, X, ImagePlus, Loader } from "lucide-react";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";
import {  STATIC_BASE } from "../../constants";

// Default room placeholder images (Unsplash — free to use)
const ROOM_PLACEHOLDERS = [
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80",
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&q=80",
  "https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=400&q=80",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=400&q=80",
];

// Get a deterministic placeholder based on room number
const getPlaceholder = (roomNumber) => {
  const idx = (roomNumber?.charCodeAt(0) ?? 0) % ROOM_PLACEHOLDERS.length;
  return ROOM_PLACEHOLDERS[idx];
};

/**
 * RoomImageUpload
 * Props:
 *   roomId       — room ID for API call
 *   roomNumber   — for placeholder selection
 *   imageUrl     — existing image URL from backend
 *   onSuccess    — callback after successful upload
 *   readOnly     — if true, just shows the image (no upload)
 *   size         — "sm" | "md" | "lg"
 */
const RoomImageUpload = ({
  roomId,
  roomNumber,
  imageUrl,
  onSuccess,
  readOnly = false,
  size = "md",
}) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const fileRef = useRef();

  const displayUrl =
    preview ??
    (imageUrl ? `${STATIC_BASE}/${imageUrl}` : null) ??
    getPlaceholder(roomNumber);

  const isPlaceholder = !preview && !imageUrl;

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return toast.error("Select an image file");
    if (file.size > 5 * 1024 * 1024)
      return toast.error("Image must be under 5MB");

    setPreview(URL.createObjectURL(file));
    setMenuOpen(false);

    const fd = new FormData();
    fd.append("file", file);
    try {
      setUploading(true);
      await api.put(`/owner/rooms/${roomId}/image`, fd);
      toast.success("Room photo updated");
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async () => {
    try {
      await api.delete(`/owner/rooms/${roomId}/image`);
      setPreview(null);
      toast.success("Room photo removed");
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    setMenuOpen(false);
  };

  const heights = { sm: "h-28", md: "h-36", lg: "h-48" };

  return (
    <div
      className={`relative w-full ${heights[size]} rounded-xl overflow-hidden group`}
    >
      {/* Image */}
      <img
        src={displayUrl}
        alt={`Room ${roomNumber}`}
        className={`w-full h-full object-cover transition-all duration-300 ${
          isPlaceholder ? "opacity-60 dark:opacity-40 grayscale" : "opacity-100"
        } ${uploading ? "blur-sm" : ""}`}
        onError={(e) => {
          e.target.src = getPlaceholder(roomNumber);
        }}
      />

      {/* Dark overlay on hover */}
      {!readOnly && (
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200" />
      )}

      {/* Uploading spinner */}
      {uploading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
          <Loader size={20} className="text-white animate-spin" />
        </div>
      )}

      {/* Upload button — shows on hover */}
      {!readOnly && !uploading && (
        <button
          onClick={() => setMenuOpen((p) => !p)}
          className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
        >
          <Camera size={14} />
        </button>
      )}

      {/* Placeholder label */}
      {isPlaceholder && !readOnly && (
        <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/50 px-2 py-1 rounded-lg">
          <ImagePlus size={11} className="text-white/70" />
          <span className="text-[10px] text-white/70">Add photo</span>
        </div>
      )}

      {/* Dropdown menu */}
      {menuOpen && (
        <div
          className="absolute bottom-9 right-2 w-36 rounded-xl overflow-hidden shadow-2xl z-10 animate-scale-in"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
          }}
        >
          <button
            onClick={() => {
              fileRef.current?.click();
            }}
            className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition-colors"
          >
            <Camera size={12} className="text-[var(--role-color)]" />
            Upload photo
          </button>
          {!isPlaceholder && (
            <button
              onClick={removeImage}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-red-500 hover:bg-red-500/10 transition-colors"
            >
              <X size={12} />
              Remove photo
            </button>
          )}
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileRef}
        type="file"
        hidden
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  );
};

export default RoomImageUpload;
