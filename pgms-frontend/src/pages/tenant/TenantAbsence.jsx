import { useState, useContext, useCallback } from "react";
import { ChevronDown, ChevronUp, CalendarDays } from "lucide-react";
import AuthContext from "../../auth/AuthContext";
import { useApi } from "../../hooks/useApi";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const today = () => new Date().toISOString().split("T")[0];
const daysBetween = (from, to) => {
  if (!from || !to || from > to) return 0;
  return Math.round((new Date(to) - new Date(from)) / 86400000) + 1;
};

// Different travel photos for the hero only — variety in the header
const HERO_PHOTOS = [
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80",
  "https://images.unsplash.com/photo-1503220317375-aaad61436b1b?w=800&q=80",
];
// Pick a photo that stays stable during the session
const HERO = HERO_PHOTOS[new Date().getDate() % HERO_PHOTOS.length];

const STATUS_STYLE = {
  APPROVED: {
    color: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.25)",
    label: "Approved ✓",
    dotBg: "bg-emerald-500",
  },
  REJECTED: {
    color: "#ef4444",
    bg: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.25)",
    label: "Rejected",
    dotBg: "bg-red-500",
  },
  REQUESTED: {
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.25)",
    label: "Pending",
    dotBg: "bg-amber-500",
  },
};

// Month abbreviations for the calendar tile
const MON = [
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
const parseDateParts = (dateStr) => {
  if (!dateStr) return { day: "—", mon: "—" };
  const [, m, d] = dateStr.split("-");
  return { day: +d, mon: MON[+m - 1] };
};

export default function TenantAbsence() {
  const { user } = useContext(AuthContext);
  const isDaily = user?.tenantType === "DAILY";
  const [fromDate, setFrom] = useState("");
  const [toDate, setTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const {
    data: absences,
    loading: histLoad,
    refetch,
  } = useApi("/tenant/absences");
  const { data: pricing } = useApi(
    `/pricing/${new Date().toISOString().slice(0, 7)}`,
    { showErrorToast: false }
  );

  const foodRate = pricing?.dailyFoodRate ?? 120;
  const days = daysBetween(fromDate, toDate);
  const savings = days * foodRate;

  const submit = useCallback(async () => {
    if (!fromDate || !toDate) return toast.error("Select both dates");
    if (fromDate > toDate)
      return toast.error("From date can't be after To date");
    try {
      setLoading(true);
      await api.post("/tenant/absence", { fromDate, toDate });
      toast.success("Absence request submitted ✅");
      setFrom("");
      setTo("");
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, refetch]);

  if (isDaily)
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          Absence
        </h2>
        <div
          className="rounded-2xl overflow-hidden"
          style={{ border: "1px solid var(--border)" }}
        >
          <div className="relative h-28">
            <img
              src={HERO}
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
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <p className="text-3xl mb-1">✈️</p>
              <p className="text-white font-bold">Not Applicable</p>
              <p className="text-white/60 text-xs mt-1">
                Daily plan — billed at exit, absences don't apply
              </p>
            </div>
          </div>
        </div>
      </div>
    );

  return (
    <div className="space-y-5 stagger-children">
      {/* Header */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          Absence
        </h2>
        <p className="text-sm text-[var(--text-tertiary)] mt-0.5">
          Approved absences reduce your food charges
        </p>
      </div>

      {/* ── Request card ── */}
      <div
        className="rounded-2xl overflow-hidden animate-slide-up"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
        }}
      >
        {/* Hero — single travel photo, used once */}
        <div className="relative h-28">
          <img
            src={HERO}
            className="w-full h-full object-cover scale-105"
            style={{ filter: "brightness(0.35)" }}
            alt=""
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg,rgba(59,130,246,0.65),rgba(29,78,216,0.5))",
            }}
          />
          <div className="absolute inset-0 flex items-center justify-between px-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center text-2xl">
                ✈️
              </div>
              <div>
                <p className="text-white font-bold">Request Absence</p>
                <p className="text-white/60 text-xs">
                  Select your away dates below
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white/60 text-[11px]">Food rate</p>
              <p className="text-white font-bold">₹{foodRate}/day</p>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Date pickers */}
          <div className="grid grid-cols-2 gap-3">
            {[
              ["From", fromDate, setFrom, today()],
              ["To", toDate, setTo, fromDate || today()],
            ].map(([lbl, val, setter, min]) => (
              <div key={lbl}>
                <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-1.5">
                  {lbl}
                </label>
                <input
                  type="date"
                  value={val}
                  min={min}
                  onChange={(e) => setter(e.target.value)}
                  className="w-full rounded-xl px-3 py-2.5 text-sm"
                  style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>
            ))}
          </div>

          {/* Live savings calculator */}
          {days > 0 && (
            <div
              className="rounded-2xl p-4 flex items-center justify-between gap-3 animate-slide-up"
              style={{
                background: "rgba(16,185,129,0.06)",
                border: "1px solid rgba(16,185,129,0.2)",
              }}
            >
              <div className="text-center">
                <p className="text-[11px] text-[var(--text-tertiary)]">
                  Duration
                </p>
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {days} day{days > 1 ? "s" : ""}
                </p>
              </div>
              <div className="text-2xl">✈️</div>
              <div className="text-center">
                <p className="text-[11px] text-emerald-500 font-semibold">
                  You save
                </p>
                <p className="text-xl font-bold text-emerald-500">
                  ₹{savings.toLocaleString("en-IN")}
                </p>
                <p className="text-[10px] text-[var(--text-tertiary)]">
                  {days} × ₹{foodRate}
                </p>
              </div>
            </div>
          )}

          <button
            onClick={submit}
            disabled={loading || !fromDate || !toDate || days === 0}
            className="w-full py-3.5 rounded-2xl text-sm font-bold text-white disabled:opacity-60 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            style={{
              background: "linear-gradient(135deg,#3b82f6,#2563eb)",
              boxShadow: "0 4px 20px rgba(59,130,246,0.3)",
            }}
          >
            {loading && (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            {loading
              ? "Submitting..."
              : `Request${days > 0 ? ` ${days}-day` : ""} Absence`}
          </button>
        </div>
      </div>

      {/* ── History ── */}
      {(absences?.length ?? 0) > 0 && (
        <div className="animate-slide-up">
          <p className="text-xs font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-3">
            History ({absences.length})
          </p>

          {histLoad
            ? [1, 2].map((i) => <SkeletonCard key={i} lines={2} />)
            : absences.map((a) => {
                const st = STATUS_STYLE[a.status] ?? STATUS_STYLE.REQUESTED;
                const isExp = expanded === a.absenceId;
                const saved = a.totalDays * foodRate;
                const from = parseDateParts(a.fromDate);
                const to = parseDateParts(a.toDate);

                return (
                  <div
                    key={a.absenceId}
                    className="rounded-2xl overflow-hidden mb-3 cursor-pointer transition-all active:scale-[0.99]"
                    style={{
                      background: st.bg,
                      border: `1px solid ${st.border}`,
                    }}
                    onClick={() => setExpanded(isExp ? null : a.absenceId)}
                  >
                    <div className="flex items-center gap-3 p-4">
                      {/* ── Calendar tile (unique per record, no photo) ── */}
                      <div
                        className="w-14 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0"
                        style={{
                          background: `${st.color}18`,
                          border: `1.5px solid ${st.color}40`,
                        }}
                      >
                        <p
                          className="text-[10px] font-bold uppercase leading-none"
                          style={{ color: st.color }}
                        >
                          {from.mon}
                        </p>
                        <p className="text-xl font-bold leading-none mt-0.5 text-[var(--text-primary)]">
                          {from.day}
                        </p>
                        {a.totalDays > 1 && (
                          <p className="text-[9px] text-[var(--text-tertiary)] leading-none mt-0.5">
                            → {to.mon} {to.day}
                          </p>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-[var(--text-primary)]">
                          {a.fromDate} → {a.toDate}
                        </p>
                        <p
                          className="text-xs mt-0.5"
                          style={{ color: st.color }}
                        >
                          {a.totalDays} day{a.totalDays > 1 ? "s" : ""}
                          {a.status === "APPROVED" &&
                            ` · ₹${saved.toLocaleString("en-IN")} saved`}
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
                        {a.createdDate && (
                          <div className="flex justify-between text-xs pt-3">
                            <span className="text-[var(--text-tertiary)]">
                              Requested on
                            </span>
                            <span className="text-[var(--text-secondary)] font-medium">
                              {a.createdDate}
                            </span>
                          </div>
                        )}
                        {a.status === "APPROVED" && (
                          <div className="flex justify-between text-xs">
                            <span className="text-[var(--text-tertiary)]">
                              Food saved
                            </span>
                            <span className="text-emerald-500 font-bold">
                              ₹{saved.toLocaleString("en-IN")}
                            </span>
                          </div>
                        )}
                        {a.rejectionReason && (
                          <div
                            className="rounded-xl px-3 py-2.5 text-xs text-red-400"
                            style={{
                              background: "rgba(239,68,68,0.08)",
                              border: "1px solid rgba(239,68,68,0.15)",
                            }}
                          >
                            <span className="font-bold">Rejected: </span>
                            {a.rejectionReason}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
        </div>
      )}

      {!histLoad && !absences?.length && (
        <EmptyState message="No absence requests yet" />
      )}
    </div>
  );
}
