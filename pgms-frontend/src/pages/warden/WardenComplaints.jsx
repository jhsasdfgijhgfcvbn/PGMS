import { useReducer, useCallback } from "react";
import { useApi } from "../../hooks/useApi";
import StatusBadge from "../../components/ui/StatusBadge";
import Modal from "../../components/ui/Modal";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { formatDateTime } from "../../utils/formatDate";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const CATEGORY_EMOJI = {
  repairs: "🛠️",
  cleaning: "🧹",
  electricity: "💡",
  water: "💧",
  wifi: "📶",
  food: "🍽️",
  security: "🔒",
  other: "📦",
};
const getEmoji = (title) => {
  const t = title?.toLowerCase() ?? "";
  for (const [key, emoji] of Object.entries(CATEGORY_EMOJI)) {
    if (t.includes(key)) return emoji;
  }
  if (t.includes("clean")) return "🧹";
  if (t.includes("water") || t.includes("pipe")) return "💧";
  if (t.includes("light") || t.includes("electric")) return "💡";
  if (t.includes("food") || t.includes("meal")) return "🍽️";
  return "📋";
};

const init = {
  notes: {},
  actionLoading: null,
  showPast: false,
  selected: null,
};
const reducer = (s, a) => {
  switch (a.type) {
    case "SET_NOTE":
      return { ...s, notes: { ...s.notes, [a.id]: a.value } };
    case "ACT_START":
      return { ...s, actionLoading: a.id };
    case "ACT_DONE":
      return { ...s, actionLoading: null };
    case "TOGGLE_PAST":
      return { ...s, showPast: !s.showPast };
    case "SELECT":
      return { ...s, selected: a.payload };
    case "DESELECT":
      return { ...s, selected: null };
    default:
      return s;
  }
};

export default function WardenComplaints() {
  const [state, dispatch] = useReducer(reducer, init);
  const { notes, actionLoading, showPast, selected } = state;
  const { data: complaints, loading, refetch } = useApi("/warden/complaints");

  const updateStatus = useCallback(
    async (id, status) => {
      const note = notes[id];
      if ((status === "IN_PROGRESS" || status === "RESOLVED") && !note?.trim())
        return toast.error("Note is required");
      dispatch({ type: "ACT_START", id });
      try {
        await api.put(`/warden/complaints/${id}/status`, { status, note });
        toast.success(`Marked as ${status.replace("_", " ").toLowerCase()}`);
        dispatch({ type: "SET_NOTE", id, value: "" });
        refetch();
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        dispatch({ type: "ACT_DONE" });
      }
    },
    [notes, refetch]
  );

  const active = (complaints ?? []).filter((c) => c.status !== "RESOLVED");
  const resolved = (complaints ?? []).filter((c) => c.status === "RESOLVED");

  return (
    <div className="space-y-5 stagger-children">
      {/* ── Hero ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 110 }}
      >
        <img
          src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1200&q=80"
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.3)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg,rgba(239,68,68,0.65),rgba(185,28,28,0.45))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-5">
          <div>
            <p className="text-white/70 text-xs">
              {active.length} active · {resolved.length} resolved
            </p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">
              Complaints
            </h2>
          </div>
          <button
            onClick={() => dispatch({ type: "TOGGLE_PAST" })}
            className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:scale-105"
            style={{
              background: "rgba(255,255,255,0.2)",
              border: "1px solid rgba(255,255,255,0.3)",
              backdropFilter: "blur(8px)",
            }}
          >
            {showPast ? "Hide Resolved" : "Show Resolved"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <SkeletonCard key={i} lines={3} />
          ))}
        </div>
      ) : (
        <div className="space-y-4 animate-slide-up">
          {/* ── Active complaints ── */}
          {active.length === 0 && !showPast ? (
            /* Beautiful empty state — not just a floating checkmark */
            <div
              className="relative rounded-2xl overflow-hidden"
              style={{ height: 200 }}
            >
              <img
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80"
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.25)" }}
                alt=""
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(135deg,rgba(16,185,129,0.5),rgba(5,150,105,0.4))",
                }}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                <p className="text-5xl mb-3">✅</p>
                <p className="text-white font-bold text-lg">All caught up!</p>
                <p className="text-white/60 text-sm mt-1">
                  No active complaints right now
                </p>
                {resolved.length > 0 && (
                  <button
                    onClick={() => dispatch({ type: "TOGGLE_PAST" })}
                    className="mt-3 px-4 py-2 rounded-xl text-sm font-bold text-white"
                    style={{
                      background: "rgba(255,255,255,0.2)",
                      border: "1px solid rgba(255,255,255,0.3)",
                    }}
                  >
                    View {resolved.length} Resolved →
                  </button>
                )}
              </div>
            </div>
          ) : (
            active.map((c) => (
              <div
                key={c.complaintId}
                className="rounded-2xl overflow-hidden transition-all hover:shadow-md"
                style={{
                  background: "rgba(239,68,68,0.04)",
                  border: "1px solid rgba(239,68,68,0.2)",
                }}
              >
                {/* Status top bar */}
                <div
                  className="h-1 w-full"
                  style={{
                    background:
                      c.status === "IN_PROGRESS" ? "#3b82f6" : "#ef4444",
                  }}
                />
                <div className="p-4 space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                        style={{ background: "rgba(239,68,68,0.1)" }}
                      >
                        {getEmoji(c.title)}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-[var(--text-primary)]">
                          {c.tenantName}
                        </p>
                        <p className="text-xs text-[var(--text-tertiary)]">
                          Room {c.roomNumber ?? "—"} ·{" "}
                          {formatDateTime(c.createdAt)}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={c.status} size="xs" />
                  </div>

                  {/* Complaint content */}
                  <div
                    className="px-3 py-3 rounded-xl"
                    style={{ background: "var(--bg-elevated)" }}
                  >
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      {c.title}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                      {c.description}
                    </p>
                  </div>

                  {c.resolutionNote && (
                    <div
                      className="px-3 py-2.5 rounded-xl text-xs"
                      style={{
                        background: "rgba(59,130,246,0.06)",
                        border: "1px solid rgba(59,130,246,0.15)",
                      }}
                    >
                      <span className="font-bold text-blue-400">Note: </span>
                      <span className="text-[var(--text-secondary)]">
                        {c.resolutionNote}
                      </span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <textarea
                      placeholder="Add resolution note..."
                      value={notes[c.complaintId] ?? ""}
                      onChange={(e) =>
                        dispatch({
                          type: "SET_NOTE",
                          id: c.complaintId,
                          value: e.target.value,
                        })
                      }
                      rows={2}
                      className="flex-1 text-sm rounded-xl px-3 py-2 resize-none placeholder-[var(--text-tertiary)]"
                      style={{
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border)",
                        color: "var(--text-primary)",
                      }}
                    />
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() =>
                          updateStatus(c.complaintId, "IN_PROGRESS")
                        }
                        disabled={actionLoading === c.complaintId}
                        className="flex-1 px-3 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-60 transition-all"
                        style={{
                          background: "linear-gradient(135deg,#3b82f6,#2563eb)",
                        }}
                      >
                        In Progress
                      </button>
                      <button
                        onClick={() => updateStatus(c.complaintId, "RESOLVED")}
                        disabled={actionLoading === c.complaintId}
                        className="flex-1 px-3 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-60 transition-all"
                        style={{
                          background: "linear-gradient(135deg,#10b981,#059669)",
                        }}
                      >
                        Resolve ✓
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}

          {/* ── Resolved section ── */}
          {showPast && resolved.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="h-px flex-1"
                  style={{ background: "var(--border)" }}
                />
                <span className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest px-1">
                  Resolved ({resolved.length})
                </span>
                <div
                  className="h-px flex-1"
                  style={{ background: "var(--border)" }}
                />
              </div>
              <div className="space-y-2">
                {resolved.map((c) => (
                  <div
                    key={c.complaintId}
                    onClick={() => dispatch({ type: "SELECT", payload: c })}
                    className="rounded-2xl p-4 flex items-center gap-3 cursor-pointer group transition-all hover:shadow-md"
                    style={{
                      background: "rgba(16,185,129,0.04)",
                      border: "1px solid rgba(16,185,129,0.15)",
                    }}
                  >
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0"
                      style={{ background: "rgba(16,185,129,0.1)" }}
                    >
                      {getEmoji(c.title)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {c.title}
                      </p>
                      <p className="text-xs text-[var(--text-tertiary)]">
                        {c.tenantName}
                      </p>
                    </div>
                    <StatusBadge status={c.status} size="xs" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <Modal
          title="Complaint Details"
          onClose={() => dispatch({ type: "DESELECT" })}
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                style={{ background: "rgba(16,185,129,0.1)" }}
              >
                {getEmoji(selected.title)}
              </div>
              <div>
                <p className="font-bold text-[var(--text-primary)]">
                  {selected.tenantName}
                </p>
                <p className="text-xs text-[var(--text-tertiary)]">
                  Room {selected.roomNumber ?? "—"}
                </p>
              </div>
            </div>
            <div
              className="rounded-xl p-4"
              style={{ background: "var(--bg-elevated)" }}
            >
              <p className="font-bold text-sm text-[var(--text-primary)] mb-1">
                {selected.title}
              </p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {selected.description}
              </p>
            </div>
            {selected.resolutionNote && (
              <div
                className="rounded-xl p-3 text-xs"
                style={{
                  background: "rgba(16,185,129,0.06)",
                  border: "1px solid rgba(16,185,129,0.15)",
                }}
              >
                <p className="text-[var(--text-tertiary)] mb-0.5">Resolution</p>
                <p className="text-emerald-400">{selected.resolutionNote}</p>
              </div>
            )}
            <p className="text-xs text-[var(--text-tertiary)]">
              {formatDateTime(selected.updatedAt)}
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}
