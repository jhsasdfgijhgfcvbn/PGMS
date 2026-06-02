import { useState, useCallback } from "react";
import { Send, ChevronDown, ChevronUp } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { formatDateTime } from "../../utils/formatDate";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const CATEGORIES = [
  {
    id: "repairs",
    emoji: "🛠️",
    label: "Repairs",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    photo:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&q=80",
  },
  {
    id: "cleaning",
    emoji: "🧹",
    label: "Cleaning",
    color: "#10b981",
    bg: "rgba(16,185,129,0.12)",
    photo:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
  },
  {
    id: "electricity",
    emoji: "💡",
    label: "Electricity",
    color: "#eab308",
    bg: "rgba(234,179,8,0.12)",
    photo:
      "https://images.unsplash.com/photo-1565043666747-69f6646db940?w=600&q=80",
  },
  {
    id: "water",
    emoji: "💧",
    label: "Water",
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.12)",
    photo:
      "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80",
  },
  {
    id: "wifi",
    emoji: "📶",
    label: "WiFi",
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.12)",
    photo:
      "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=80",
  },
  {
    id: "food",
    emoji: "🍽️",
    label: "Food",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.12)",
    photo:
      "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&q=80",
  },
  {
    id: "security",
    emoji: "🔒",
    label: "Security",
    color: "#6366f1",
    bg: "rgba(99,102,241,0.12)",
    photo:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
  },
  {
    id: "other",
    emoji: "📦",
    label: "Other",
    color: "#64748b",
    bg: "rgba(100,116,139,0.12)",
    photo:
      "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&q=80",
  },
];

const STATUS_STYLE = {
  OPEN: { color: "#f59e0b", bg: "rgba(245,158,11,0.08)", label: "Open" },
  IN_PROGRESS: {
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.08)",
    label: "In Progress",
  },
  RESOLVED: {
    color: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    label: "Resolved",
  },
};

export default function TenantComplaints() {
  const [step, setStep] = useState("category");
  const [category, setCategory] = useState(null);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const {
    data: complaints,
    loading: histLoad,
    refetch,
  } = useApi("/tenant/complaints");

  const selectCategory = (cat) => {
    setCategory(cat);
    setStep("form");
  };

  const submit = useCallback(async () => {
    if (!title.trim() || !desc.trim())
      return toast.error("Fill title and description");
    try {
      setLoading(true);
      const fullTitle = category ? `[${category.label}] ${title}` : title;
      await api.post("/tenant/complaint", {
        title: fullTitle,
        description: desc,
      });
      toast.success("Complaint raised ✅");
      setTitle("");
      setDesc("");
      setCategory(null);
      setStep("category");
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [title, desc, category, refetch]);

  const open = (complaints ?? []).filter((c) => c.status !== "RESOLVED").length;
  const resolved = (complaints ?? []).filter(
    (c) => c.status === "RESOLVED"
  ).length;

  return (
    <div className="space-y-5 stagger-children">
      {/* Header */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          Complaints
        </h2>
        <div className="flex gap-3 mt-1">
          {open > 0 && (
            <span className="text-xs font-semibold text-amber-500">
              {open} open
            </span>
          )}
          {resolved > 0 && (
            <span className="text-xs font-semibold text-emerald-500">
              {resolved} resolved
            </span>
          )}
        </div>
      </div>

      {/* ── Raise complaint card ── */}
      <div
        className="rounded-2xl overflow-hidden animate-slide-up"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
        }}
      >
        {step === "category" ? (
          <>
            {/* Header with photo background */}
            <div className="relative h-24">
              <img
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80"
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.3)" }}
                alt=""
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(135deg,rgba(99,102,241,0.6),rgba(79,70,229,0.4))",
                }}
              />
              <div className="absolute inset-0 flex items-center px-5 gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-xl">
                  🛎️
                </div>
                <div>
                  <p className="text-white font-bold">Raise a Complaint</p>
                  <p className="text-white/60 text-xs">
                    Select what the issue is about
                  </p>
                </div>
              </div>
            </div>

            {/* Category grid */}
            <div className="p-4 grid grid-cols-4 gap-2.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => selectCategory(cat)}
                  className="relative rounded-2xl overflow-hidden active:scale-95 transition-all hover:scale-105 group"
                >
                  {/* Category photo background */}
                  <div className="h-16 relative">
                    <img
                      src={cat.photo}
                      className="w-full h-full object-cover"
                      style={{ filter: "brightness(0.35)" }}
                      alt=""
                    />
                    <div
                      className="absolute inset-0"
                      style={{ background: `${cat.color}60` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-2xl">
                      {cat.emoji}
                    </div>
                  </div>
                  <div className="py-2 px-1" style={{ background: cat.bg }}>
                    <p
                      className="text-[11px] font-bold text-center leading-tight"
                      style={{ color: cat.color }}
                    >
                      {cat.label}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Form header with selected category photo */}
            <div className="relative h-24">
              <img
                src={category?.photo ?? ""}
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.3)" }}
                alt=""
              />
              <div
                className="absolute inset-0"
                style={{ background: `${category?.color ?? "#6366f1"}70` }}
              />
              <div className="absolute inset-0 flex items-center justify-between px-5">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setStep("category");
                      setCategory(null);
                    }}
                    className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white text-sm font-bold"
                  >
                    ←
                  </button>
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl"
                    style={{ background: "rgba(255,255,255,0.15)" }}
                  >
                    {category?.emoji}
                  </div>
                  <div>
                    <p className="text-white font-bold">{category?.label}</p>
                    <p className="text-white/60 text-xs">Describe your issue</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="p-5 space-y-3 animate-slide-up">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={`e.g. ${category?.label} issue in my room`}
                className="w-full rounded-xl px-4 py-3 text-sm placeholder-[var(--text-tertiary)]"
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border)",
                  color: "var(--text-primary)",
                }}
              />
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Describe the problem in detail..."
                rows={3}
                className="w-full rounded-xl px-4 py-3 text-sm placeholder-[var(--text-tertiary)] resize-none"
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border)",
                  color: "var(--text-primary)",
                }}
              />
              <button
                onClick={submit}
                disabled={loading || !title.trim() || !desc.trim()}
                className="w-full py-3.5 rounded-2xl text-sm font-bold text-white disabled:opacity-60 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                style={{
                  background: `linear-gradient(135deg, ${
                    category?.color ?? "#6366f1"
                  }, ${category?.color ?? "#4f46e5"}cc)`,
                  boxShadow: `0 4px 20px ${category?.color ?? "#6366f1"}40`,
                }}
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send size={15} />
                )}
                {loading ? "Submitting..." : "Submit Complaint"}
              </button>
            </div>
          </>
        )}
      </div>

      {/* ── History ── */}
      {(complaints?.length ?? 0) > 0 && (
        <div className="animate-slide-up">
          <p className="text-xs font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-3">
            My Complaints
          </p>
          {histLoad
            ? [1, 2].map((i) => <SkeletonCard key={i} lines={2} />)
            : complaints.map((c) => {
                const st = STATUS_STYLE[c.status] ?? STATUS_STYLE.OPEN;
                const isExp = expanded === c.complaintId;
                return (
                  <div
                    key={c.complaintId}
                    className="rounded-2xl overflow-hidden mb-3"
                    style={{
                      background: st.bg,
                      border: `1px solid ${st.color}30`,
                    }}
                  >
                    <div
                      className="h-1 w-full"
                      style={{ background: st.color }}
                    />
                    <div
                      className="p-4 cursor-pointer"
                      onClick={() => setExpanded(isExp ? null : c.complaintId)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm text-[var(--text-primary)] truncate">
                            {c.title}
                          </p>
                          <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                            {formatDateTime(c.createdAt)}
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
                    </div>
                    {isExp && (
                      <div
                        className="px-4 pb-4 space-y-3 animate-slide-up"
                        style={{ borderTop: `1px solid ${st.color}20` }}
                      >
                        <div className="flex justify-end pt-3">
                          <div
                            className="max-w-[85%] px-4 py-3 rounded-2xl rounded-tr-sm"
                            style={{
                              background: "var(--role-muted)",
                              border: "1px solid var(--role-color)33",
                            }}
                          >
                            <p
                              className="text-[11px] font-bold mb-1"
                              style={{ color: "var(--role-color)" }}
                            >
                              You
                            </p>
                            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                              {c.description}
                            </p>
                          </div>
                        </div>
                        {c.resolutionNote && (
                          <div className="flex justify-start">
                            <div
                              className="max-w-[85%] px-4 py-3 rounded-2xl rounded-tl-sm"
                              style={{
                                background: "rgba(16,185,129,0.07)",
                                border: "1px solid rgba(16,185,129,0.2)",
                              }}
                            >
                              <p className="text-[11px] font-bold text-emerald-500 mb-1">
                                Management
                              </p>
                              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                {c.resolutionNote}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
        </div>
      )}
      {!histLoad && !complaints?.length && (
        <EmptyState message="No complaints yet" />
      )}
    </div>
  );
}
