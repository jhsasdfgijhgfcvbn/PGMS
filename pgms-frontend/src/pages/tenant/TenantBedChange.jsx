import { useState, useCallback } from "react";
import { BedDouble, ChevronDown, ChevronUp, ArrowRight } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

// Unsplash bedroom photos for each sharing type
const SHARING_TYPES = [
  {
    value: 1,
    label: "Private",
    sub: "Room to yourself",
    emoji: "👤",
    photo:
      "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&q=80",
    color: "#6366f1",
    bg: "rgba(99,102,241,0.08)",
  },
  {
    value: 2,
    label: "Double",
    sub: "2 sharing",
    emoji: "👥",
    photo:
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=400&q=80",
    color: "#10b981",
    bg: "rgba(16,185,129,0.08)",
  },
  {
    value: 3,
    label: "Triple",
    sub: "3 sharing",
    emoji: "👨‍👩‍👦",
    photo:
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400&q=80",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
  },
  {
    value: 4,
    label: "Quad",
    sub: "4 sharing",
    emoji: "👨‍👩‍👧‍👦",
    photo:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&q=80",
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.08)",
  },
];

const STATUS_STYLE = {
  REQUESTED: {
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.25)",
    label: "Pending",
  },
  APPROVED: {
    color: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.25)",
    label: "Approved",
  },
  REJECTED: {
    color: "#ef4444",
    bg: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.25)",
    label: "Rejected",
  },
  COMPLETED: {
    color: "#6366f1",
    bg: "rgba(99,102,241,0.08)",
    border: "rgba(99,102,241,0.25)",
    label: "Completed ✓",
  },
};

export default function TenantBedChange() {
  const [sharing, setSharing] = useState(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const {
    data: requests,
    loading: histLoad,
    refetch,
  } = useApi("/tenant/bed-change-requests");

  const selected = SHARING_TYPES.find((t) => t.value === sharing);

  const submit = useCallback(async () => {
    if (!reason.trim() || !sharing)
      return toast.error("Select sharing type and enter a reason");
    try {
      setLoading(true);
      await api.post("/tenant/bed-change-request", {
        reason,
        preferredSharing: sharing,
      });
      toast.success("Request submitted ✅");
      setReason("");
      setSharing(null);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [reason, sharing, refetch]);

  return (
    <div className="space-y-5 stagger-children">
      {/* Header */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          Bed Change
        </h2>
        <p className="text-sm text-[var(--text-tertiary)] mt-0.5">
          Request a different room or sharing preference
        </p>
      </div>

      {/* New request card */}
      <div className="card overflow-hidden animate-slide-up">
        <div
          className="px-5 py-4"
          style={{
            background:
              "linear-gradient(135deg, rgba(139,92,246,0.1), rgba(139,92,246,0.02))",
          }}
        >
          <div className="flex items-center gap-2">
            <BedDouble size={16} style={{ color: "var(--role-color)" }} />
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              New Request
            </h3>
          </div>
          <p className="text-xs text-[var(--text-tertiary)] mt-0.5 ml-6">
            Choose your preferred room type
          </p>
        </div>

        <div className="p-5 space-y-5">
          {/* ── Sharing type — visual cards ── */}
          <div>
            <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-3">
              Preferred Sharing
            </label>
            <div className="grid grid-cols-2 gap-3">
              {SHARING_TYPES.map((type) => {
                const isSelected = sharing === type.value;
                return (
                  <button
                    key={type.value}
                    onClick={() => setSharing(type.value)}
                    className="relative rounded-2xl overflow-hidden transition-all active:scale-95"
                    style={{
                      border: isSelected
                        ? `2px solid ${type.color}`
                        : "2px solid transparent",
                      boxShadow: isSelected
                        ? `0 0 20px ${type.color}30`
                        : "none",
                    }}
                  >
                    {/* Room photo */}
                    <div className="relative h-20 overflow-hidden">
                      <img
                        src={type.photo}
                        className="w-full h-full object-cover"
                        style={{
                          filter: isSelected
                            ? "brightness(0.6)"
                            : "brightness(0.4)",
                        }}
                        alt={type.label}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background: isSelected
                            ? `${type.color}50`
                            : "rgba(0,0,0,0.3)",
                        }}
                      />
                      {/* Check mark */}
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-white flex items-center justify-center">
                          <span className="text-[10px]">✓</span>
                        </div>
                      )}
                    </div>
                    {/* Label */}
                    <div
                      className="px-3 py-2.5 text-left"
                      style={{
                        background: isSelected ? type.bg : "var(--bg-elevated)",
                      }}
                    >
                      <p
                        className="text-sm font-bold"
                        style={{
                          color: isSelected
                            ? type.color
                            : "var(--text-primary)",
                        }}
                      >
                        {type.emoji} {type.label}
                      </p>
                      <p
                        className="text-[11px]"
                        style={{
                          color: isSelected
                            ? type.color
                            : "var(--text-tertiary)",
                        }}
                      >
                        {type.sub}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-1.5">
              Reason
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why do you want to change? (e.g. too noisy, roommate issues...)"
              rows={3}
              className="w-full rounded-xl px-4 py-3 text-sm placeholder-[var(--text-tertiary)] resize-none"
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          {/* Selected preview */}
          {selected && reason.trim() && (
            <div
              className="flex items-center gap-3 px-4 py-3 rounded-xl animate-fade-in"
              style={{
                background: selected.bg,
                border: `1px solid ${selected.color}30`,
              }}
            >
              <span className="text-lg">{selected.emoji}</span>
              <div className="flex-1 min-w-0">
                <p
                  className="text-xs font-semibold"
                  style={{ color: selected.color }}
                >
                  Requesting {selected.label} room
                </p>
                <p className="text-[11px] text-[var(--text-tertiary)] truncate">
                  {reason}
                </p>
              </div>
              <ArrowRight size={14} style={{ color: selected.color }} />
            </div>
          )}

          <button
            onClick={submit}
            disabled={loading || !sharing || !reason.trim()}
            className="w-full py-3.5 rounded-2xl text-sm font-bold text-white disabled:opacity-60 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            style={{
              background: selected
                ? `linear-gradient(135deg, ${selected.color}, ${selected.color}cc)`
                : "var(--role-color)",
              boxShadow: selected
                ? `0 4px 20px ${selected.color}40`
                : "0 4px 20px var(--role-glow)",
            }}
          >
            {loading && (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            {loading
              ? "Submitting..."
              : `Request ${selected ? selected.label : ""} Room`}
          </button>
        </div>
      </div>

      {/* ── History ── */}
      {(requests?.length ?? 0) > 0 && (
        <div className="animate-slide-up">
          <p className="text-xs font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-3">
            My Requests
          </p>

          {histLoad
            ? [1, 2].map((i) => <SkeletonCard key={i} lines={2} />)
            : requests.map((r) => {
                const st = STATUS_STYLE[r.status] ?? STATUS_STYLE.REQUESTED;
                const sh = SHARING_TYPES.find(
                  (t) => t.value === r.preferredSharing
                );
                const isExp = expanded === r.requestId;

                return (
                  <div
                    key={r.requestId}
                    className="rounded-2xl overflow-hidden mb-3 cursor-pointer transition-all"
                    style={{
                      background: st.bg,
                      border: `1px solid ${st.border}`,
                    }}
                    onClick={() => setExpanded(isExp ? null : r.requestId)}
                  >
                    <div className="flex items-center gap-3 p-4">
                      {sh && (
                        <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                          <img
                            src={sh.photo}
                            className="w-full h-full object-cover"
                            alt=""
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-[var(--text-primary)]">
                          {sh?.emoji ?? "🛏️"}{" "}
                          {sh?.label ?? r.preferredSharing + " Sharing"}
                        </p>
                        <p className="text-xs text-[var(--text-tertiary)] truncate mt-0.5">
                          {r.reason}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className="badge text-[10px] font-bold px-2.5 py-1 rounded-full"
                          style={{
                            background: `${st.color}20`,
                            color: st.color,
                          }}
                        >
                          {st.label}
                        </span>
                        {isExp ? (
                          <ChevronUp
                            size={13}
                            className="text-[var(--text-tertiary)]"
                          />
                        ) : (
                          <ChevronDown
                            size={13}
                            className="text-[var(--text-tertiary)]"
                          />
                        )}
                      </div>
                    </div>

                    {isExp && (
                      <div
                        className="px-4 pb-4 space-y-2 animate-slide-up"
                        style={{ borderTop: `1px solid ${st.border}` }}
                      >
                        {/* COMPLETED — show success message */}
                        {r.status === "COMPLETED" && (
                          <div
                            className="rounded-xl px-3 py-2.5 text-xs text-[#6366f1] mt-3"
                            style={{
                              background: "rgba(99,102,241,0.08)",
                              border: "1px solid rgba(99,102,241,0.2)",
                            }}
                          >
                            🛏️ Bed change completed — you have been moved to
                            your new bed.
                          </div>
                        )}

                        {/* APPROVED — show approval comment */}
                        {r.status === "APPROVED" && r.approvalComment && (
                          <div
                            className="rounded-xl px-3 py-2 text-xs text-emerald-400 mt-3"
                            style={{
                              background: "rgba(16,185,129,0.06)",
                              border: "1px solid rgba(16,185,129,0.15)",
                            }}
                          >
                            {r.approvalComment}
                          </div>
                        )}

                        {/* REJECTED — show rejection reason */}
                        {r.status === "REJECTED" && r.rejectionReason && (
                          <div
                            className="rounded-xl px-3 py-2 text-xs text-red-400 mt-3"
                            style={{
                              background: "rgba(239,68,68,0.06)",
                              border: "1px solid rgba(239,68,68,0.15)",
                            }}
                          >
                            <span className="font-bold">Rejected: </span>
                            {r.rejectionReason}
                          </div>
                        )}

                        {/* Requested date */}
                        {r.createdDate && (
                          <div className="flex justify-between text-xs pt-1">
                            <span className="text-[var(--text-tertiary)]">
                              Requested on
                            </span>
                            <span className="text-[var(--text-secondary)] font-medium">
                              {r.createdDate}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
        </div>
      )}

      {!histLoad && !requests?.length && (
        <EmptyState message="No bed change requests yet" />
      )}
    </div>
  );
}
