import { useReducer, useCallback } from "react";
import { Calendar, MapPin } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import StatusBadge from "../../components/ui/StatusBadge";
import { SkeletonCard } from "../../components/ui/Skeleton";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const AVATAR_COLORS = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#3b82f6",
];
const avatarColor = (name) =>
  AVATAR_COLORS[(name?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

const reducer = (s, a) => {
  switch (a.type) {
    case "SET_REASON":
      return { ...s, reasons: { ...s.reasons, [a.id]: a.value } };
    case "ACT_START":
      return { ...s, actionLoading: a.id };
    case "ACT_DONE":
      return { ...s, actionLoading: null };
    default:
      return s;
  }
};

export default function WardenAbsences() {
  const [state, dispatch] = useReducer(reducer, {
    reasons: {},
    actionLoading: null,
  });
  const { reasons, actionLoading } = state;
  const {
    data: absences,
    loading,
    refetch,
  } = useApi("/warden/absences?status=REQUESTED");

  const updateStatus = useCallback(
    async (id, status) => {
      if (status === "REJECTED" && !reasons[id]?.trim())
        return toast.error("Rejection reason required");
      dispatch({ type: "ACT_START", id });
      try {
        await api.put(
          `/warden/absences/${id}`,
          { rejectionReason: reasons[id] },
          { params: { status } }
        );
        toast.success(`Absence ${status.toLowerCase()}`);
        dispatch({ type: "SET_REASON", id, value: "" });
        refetch();
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        dispatch({ type: "ACT_DONE" });
      }
    },
    [reasons, refetch]
  );

  return (
    <div className="space-y-5 stagger-children">
      {/* ── Hero ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 110 }}
      >
        <img
          src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&q=80"
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.3)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg,rgba(59,130,246,0.65),rgba(29,78,216,0.45))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-5">
          <div>
            <p className="text-white/70 text-xs">
              {absences?.length ?? 0} pending approval
            </p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">
              Absence Requests
            </h2>
          </div>
          {(absences?.length ?? 0) > 0 && (
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-2xl">
              ✈️
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <SkeletonCard key={i} lines={3} />
          ))}
        </div>
      ) : !absences?.length ? (
        /* Beautiful empty state */
        <div
          className="relative rounded-2xl overflow-hidden"
          style={{ height: 200 }}
        >
          <img
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80"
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
              No pending absence requests
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4 animate-slide-up">
          {absences.map((a) => (
            <div
              key={a.absenceId}
              className="rounded-2xl overflow-hidden transition-all hover:shadow-md"
              style={{
                background: "rgba(59,130,246,0.04)",
                border: "1px solid rgba(59,130,246,0.2)",
              }}
            >
              {/* Top accent */}
              <div className="h-1 w-full" style={{ background: "#3b82f6" }} />

              <div className="p-4 space-y-3">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold text-white shrink-0"
                      style={{ background: avatarColor(a.tenantName) }}
                    >
                      {a.tenantName?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[var(--text-primary)]">
                        {a.tenantName}
                      </p>
                      {(a.roomNumber || a.bedNumber) && (
                        <div className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                          <MapPin size={10} /> Room {a.roomNumber ?? "—"} · Bed{" "}
                          {a.bedNumber ?? "—"}
                        </div>
                      )}
                    </div>
                  </div>
                  <StatusBadge status={a.status} />
                </div>

                {/* Date range */}
                <div
                  className="flex items-center gap-3 px-4 py-3 rounded-xl"
                  style={{
                    background: "rgba(59,130,246,0.08)",
                    border: "1px solid rgba(59,130,246,0.15)",
                  }}
                >
                  <Calendar size={14} className="text-blue-400 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      {a.fromDate} → {a.toDate}
                    </p>
                    <p className="text-xs text-blue-400">
                      {a.totalDays} day{a.totalDays !== 1 ? "s" : ""} away
                    </p>
                  </div>
                  <span className="text-2xl">✈️</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => updateStatus(a.absenceId, "APPROVED")}
                    disabled={actionLoading === a.absenceId}
                    className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60 transition-all active:scale-[0.98]"
                    style={{
                      background: "linear-gradient(135deg,#10b981,#059669)",
                    }}
                  >
                    Approve ✓
                  </button>
                  <div className="flex-1 flex gap-1.5">
                    <input
                      placeholder="Rejection reason"
                      value={reasons[a.absenceId] ?? ""}
                      onChange={(e) =>
                        dispatch({
                          type: "SET_REASON",
                          id: a.absenceId,
                          value: e.target.value,
                        })
                      }
                      className="flex-1 min-w-0 text-xs rounded-xl px-3 placeholder-[var(--text-tertiary)]"
                      style={{
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border)",
                        color: "var(--text-primary)",
                      }}
                    />
                    <button
                      onClick={() => updateStatus(a.absenceId, "REJECTED")}
                      disabled={actionLoading === a.absenceId}
                      className="px-3 py-2.5 rounded-xl text-xs font-bold text-white disabled:opacity-60 shrink-0"
                      style={{
                        background: "linear-gradient(135deg,#ef4444,#dc2626)",
                      }}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
