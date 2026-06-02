import { useState } from "react";
import {
  Upload,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
} from "lucide-react";
import ImageLightbox from "../../components/ui/ImageLightBox";
import { useApi } from "../../hooks/useApi";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { formatINR } from "../../utils/formatCurrency";
import { STATIC_BASE } from "../../constants";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

// Unsplash room photos — deterministic by room number
const ROOM_PHOTOS = [
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80",
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80",
  "https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=800&q=80",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80",
];
const roomPhoto = (rn) =>
  ROOM_PHOTOS[(rn?.charCodeAt(0) ?? 0) % ROOM_PHOTOS.length];

const STATUS_STYLE = {
  PENDING: {
    gradient:
      "linear-gradient(135deg,rgba(239,68,68,0.92),rgba(185,28,28,0.88))",
    border: "rgba(239,68,68,0.3)",
    bg: "rgba(239,68,68,0.04)",
    label: "Payment Due",
    icon: <Clock size={13} />,
    chip: "bg-red-500/20 text-red-300",
  },
  PAYMENT_SUBMITTED: {
    gradient:
      "linear-gradient(135deg,rgba(245,158,11,0.92),rgba(180,83,9,0.88))",
    border: "rgba(245,158,11,0.3)",
    bg: "rgba(245,158,11,0.04)",
    label: "Under Review",
    icon: <Clock size={13} />,
    chip: "bg-amber-500/20 text-amber-300",
  },
  PAID: {
    gradient:
      "linear-gradient(135deg,rgba(16,185,129,0.92),rgba(4,120,87,0.88))",
    border: "rgba(16,185,129,0.3)",
    bg: "rgba(16,185,129,0.04)",
    label: "Paid",
    icon: <CheckCircle2 size={13} />,
    chip: "bg-emerald-500/20 text-emerald-300",
  },
  REJECTED: {
    gradient:
      "linear-gradient(135deg,rgba(239,68,68,0.92),rgba(185,28,28,0.88))",
    border: "rgba(239,68,68,0.3)",
    bg: "rgba(239,68,68,0.04)",
    label: "Proof Rejected",
    icon: <AlertCircle size={13} />,
    chip: "bg-red-500/20 text-red-300",
  },
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const fmtMonth = (ym) => {
  if (!ym) return "—";
  const [y, m] = ym.split("-");
  return { month: MONTHS[+m - 1], year: y };
};

// ── Single rent card ──────────────────────────────────────────────
const RentCard = ({ rent, onLightbox }) => {
  const [expanded, setExpanded] = useState(false);
  const [uploading, setUploading] = useState(false);
  const style = STATUS_STYLE[rent.status] ?? STATUS_STYLE.PENDING;
  const photo = roomPhoto(rent.roomNumber);
  const { month, year } = fmtMonth(rent.billingMonth);
  const canUpload = rent.status === "PENDING" || rent.status === "REJECTED";

  const upload = async (file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      setUploading(true);
      await api.post(`/tenant/rents/${rent.rentId}/payment-proof`, fd);
      toast.success("Proof uploaded ✅");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-xl"
      style={{ border: `1px solid ${style.border}`, background: style.bg }}
    >
      {/* ── Card header — photo + gradient overlay ── */}
      <div className="relative overflow-hidden" style={{ height: 110 }}>
        <img
          src={photo}
          className="w-full h-full object-cover scale-105"
          style={{ filter: "brightness(0.4)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{ background: style.gradient }}
        />

        {/* Content over photo */}
        <div className="absolute inset-0 flex items-center justify-between px-5">
          <div>
            <p className="text-white/70 text-xs font-medium uppercase tracking-wider">
              {month}
            </p>
            <p className="text-white font-bold text-3xl leading-none">{year}</p>
            <p className="text-white/60 text-xs mt-1.5">
              Room {rent.roomNumber ?? "—"} · Bed {rent.bedNumber ?? "—"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-white/70 text-xs">Total Due</p>
            <p className="text-white font-bold text-2xl leading-none">
              ₹{formatINR(rent.totalAmount)}
            </p>
            <div
              className={`inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-full text-[10px] font-bold ${style.chip}`}
            >
              {style.icon} {style.label}
            </div>
          </div>
        </div>
      </div>

      {/* ── Rejected warning ── */}
      {rent.status === "REJECTED" && (
        <div
          className="mx-4 mt-3 px-3 py-2 rounded-xl text-xs text-red-400 flex items-center gap-2"
          style={{
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.2)",
          }}
        >
          <AlertCircle size={13} /> Proof rejected — please re-upload
        </div>
      )}

      {/* ── Upload CTA — prominent when needed ── */}
      {canUpload && (
        <div className="px-4 pt-3">
          <label
            className="flex items-center gap-3 cursor-pointer w-full rounded-2xl px-5 py-3.5 transition-all active:scale-[0.98]"
            style={{ background: style.gradient }}
          >
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              {uploading ? (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <Upload size={16} className="text-white" />
              )}
            </div>
            <div>
              <p className="text-white font-semibold text-sm">
                {uploading
                  ? "Uploading proof..."
                  : rent.paymentProofPath
                  ? "Re-upload payment proof"
                  : "Upload payment proof"}
              </p>
              <p className="text-white/60 text-xs">JPG, PNG or PDF · Max 2MB</p>
            </div>
            <input
              type="file"
              className="hidden"
              accept="image/*,.pdf"
              disabled={uploading}
              onChange={(e) => upload(e.target.files?.[0])}
            />
          </label>
        </div>
      )}

      {/* ── Submitted proof view ── */}
      {rent.status === "PAYMENT_SUBMITTED" && rent.paymentProofPath && (
        <div className="px-4 pt-3">
          <button
            onClick={() =>
              onLightbox(
                `${STATIC_BASE}${rent.paymentProofPath}`,
                `${month} ${year} Proof`
              )
            }
            className="flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl w-full"
            style={{
              background: "rgba(245,158,11,0.1)",
              color: "#f59e0b",
              border: "1px solid rgba(245,158,11,0.2)",
            }}
          >
            <Eye size={13} /> View submitted proof · Awaiting review
          </button>
        </div>
      )}

      {/* ── Paid proof view ── */}
      {rent.status === "PAID" && rent.paymentProofPath && (
        <div className="px-4 pt-3">
          <button
            onClick={() =>
              onLightbox(
                `${STATIC_BASE}${rent.paymentProofPath}`,
                `${month} ${year} Receipt`
              )
            }
            className="flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl w-full"
            style={{
              background: "rgba(16,185,129,0.1)",
              color: "#10b981",
              border: "1px solid rgba(16,185,129,0.2)",
            }}
          >
            <Eye size={13} /> View payment receipt
          </button>
        </div>
      )}

      {/* ── Expand for breakdown ── */}
      <button
        onClick={() => setExpanded((p) => !p)}
        className="w-full flex items-center justify-between px-5 py-3.5 transition-colors mt-2"
        style={{ borderTop: `1px solid ${style.border}` }}
      >
        <span className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wide">
          Bill Breakdown
        </span>
        {expanded ? (
          <ChevronUp size={14} className="text-[var(--text-tertiary)]" />
        ) : (
          <ChevronDown size={14} className="text-[var(--text-tertiary)]" />
        )}
      </button>

      {expanded && (
        <div className="px-5 pb-5 space-y-2 animate-slide-up">
          {[
            ["Base Rent", rent.baseRent, false],
            rent.foodCharges > 0 && ["Food Charges", rent.foodCharges, false],
            rent.foodDeduction > 0 && [
              "Food Deduction",
              -rent.foodDeduction,
              true,
            ],
            rent.utilityCharges > 0 && ["Utility", rent.utilityCharges, false],
          ]
            .filter(Boolean)
            .map(([label, amount, negative]) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-[var(--text-tertiary)]">{label}</span>
                <span
                  className={
                    negative
                      ? "text-emerald-500 font-medium"
                      : "text-[var(--text-secondary)] font-medium"
                  }
                >
                  {negative ? "-" : ""}₹{formatINR(Math.abs(amount))}
                </span>
              </div>
            ))}
          <div
            className="flex justify-between text-sm font-bold pt-2"
            style={{ borderTop: `1px solid ${style.border}` }}
          >
            <span className="text-[var(--text-primary)]">Total</span>
            <span
              style={{
                color: style.gradient.includes("10b981")
                  ? "#10b981"
                  : "var(--text-primary)",
              }}
            >
              ₹{formatINR(rent.totalAmount)}
            </span>
          </div>
          {rent.utilities?.length > 0 && (
            <div className="pt-2 space-y-1.5">
              <p className="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-wider">
                Utilities
              </p>
              {rent.utilities.map((u) => (
                <div
                  key={u.utilityType}
                  className="flex justify-between text-xs"
                >
                  <span className="text-[var(--text-tertiary)]">
                    {u.utilityType}
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    {u.unitsConsumed}u × ₹{u.pricePerUnit}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Filter chip ───────────────────────────────────────────────────
const FilterChip = ({ label, active, count, color, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all"
    style={
      active
        ? {
            background: color,
            color: "#fff",
            boxShadow: `0 4px 12px ${color}40`,
          }
        : {
            background: "var(--bg-elevated)",
            color: "var(--text-secondary)",
            border: "1px solid var(--border)",
          }
    }
  >
    {label}
    {count > 0 && (
      <span
        className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
          active
            ? "bg-white/25 text-white"
            : "bg-[var(--border)] text-[var(--text-tertiary)]"
        }`}
      >
        {count}
      </span>
    )}
  </button>
);

// ── Main ─────────────────────────────────────────────────────────
const FILTERS = [
  { label: "All", value: "ALL", color: "#6366f1" },
  { label: "Pending", value: "PENDING", color: "#ef4444" },
  { label: "Reviewing", value: "PAYMENT_SUBMITTED", color: "#f59e0b" },
  { label: "Paid", value: "PAID", color: "#10b981" },
];

export default function TenantRents() {
  const [filter, setFilter] = useState("ALL");
  const [lightbox, setLightbox] = useState(null);
  const { data: rents, loading } = useApi("/tenant/rents");

  const filtered = (rents ?? []).filter(
    (r) =>
      filter === "ALL" ||
      r.status === filter ||
      (filter === "PENDING" && r.status === "REJECTED")
  );

  const countFor = (v) =>
    (rents ?? []).filter((r) =>
      v === "ALL"
        ? true
        : r.status === v || (v === "PENDING" && r.status === "REJECTED")
    ).length;

  return (
    <div className="space-y-5 stagger-children">
      {/* Header */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          My Rents
        </h2>
        <p className="text-sm text-[var(--text-tertiary)] mt-0.5">
          Tap any card to see full breakdown
        </p>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 flex-wrap animate-slide-up">
        {FILTERS.map((f) => (
          <FilterChip
            key={f.value}
            label={f.label}
            active={filter === f.value}
            count={f.value !== "ALL" ? countFor(f.value) : 0}
            color={f.color}
            onClick={() => setFilter(f.value)}
          />
        ))}
      </div>

      {/* Cards */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <SkeletonCard key={i} lines={4} />
          ))}
        </div>
      ) : !filtered.length ? (
        <EmptyState
          title="No rents"
          message="Rent records will appear here once generated"
        />
      ) : (
        <div className="space-y-4 animate-slide-up">
          {filtered.map((r) => (
            <RentCard
              key={r.rentId}
              rent={r}
              onLightbox={(src, title) => setLightbox({ src, title })}
            />
          ))}
        </div>
      )}

      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          title={lightbox.title}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
