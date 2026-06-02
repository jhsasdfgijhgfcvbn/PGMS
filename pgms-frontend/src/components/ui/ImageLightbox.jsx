import { useEffect, useCallback, useState } from "react";
import { X, ZoomIn, ZoomOut, Download } from "lucide-react";

/**
 * ImageLightbox — in-app image viewer
 * Props:
 *   src     — image URL
 *   title   — optional caption
 *   onClose — close handler
 */
const ImageLightbox = ({ src, title, onClose }) => {
  const [scale, setScale] = useState(1);

  const handleEsc = useCallback((e) => {
    if (e.key === "Escape") onClose();
  }, [onClose]);

  useEffect(() => {
    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [handleEsc]);

  const zoomIn  = (e) => { e.stopPropagation(); setScale(s => Math.min(s + 0.25, 3)); };
  const zoomOut = (e) => { e.stopPropagation(); setScale(s => Math.max(s - 0.25, 0.5)); };

  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col animate-fade-in"
      style={{ background: "rgba(0,0,0,0.92)", backdropFilter: "blur(8px)" }}
      onClick={onClose}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 shrink-0 z-10"
        onClick={(e) => e.stopPropagation()}
        style={{ background: "rgba(0,0,0,0.5)" }}>
        <p className="text-sm font-semibold text-white truncate">{title ?? "Payment Proof"}</p>
        <div className="flex items-center gap-2">
          <button onClick={zoomOut}
            className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors">
            <ZoomOut size={16} />
          </button>
          <span className="text-xs text-white/50 w-10 text-center">{Math.round(scale * 100)}%</span>
          <button onClick={zoomIn}
            className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors">
            <ZoomIn size={16} />
          </button>
          <a href={src} download target="_blank" rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors">
            <Download size={16} />
          </a>
          <button onClick={onClose}
            className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors ml-1">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Image */}
      <div className="flex-1 flex items-center justify-center overflow-hidden p-4"
        onClick={onClose}>
        <img
          src={src}
          alt={title ?? "proof"}
          onClick={(e) => e.stopPropagation()}
          style={{
            transform: `scale(${scale})`,
            transition: "transform 0.2s ease",
            maxHeight: "100%",
            maxWidth: "100%",
            objectFit: "contain",
            borderRadius: 12,
            boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
          }}
        />
      </div>

      {/* Bottom hint */}
      <p className="text-center text-xs text-white/30 pb-4 shrink-0">
        Click outside or press Esc to close
      </p>
    </div>
  );
};

export default ImageLightbox;