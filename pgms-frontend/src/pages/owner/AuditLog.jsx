import { useState, useMemo } from "react";
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Clock,
  ArrowRight,
} from "lucide-react";
import { useApi } from "../../hooks/useApi";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { formatDateTime } from "../../utils/formatDate";

const ACTION_CONFIG = {
  RENT_REVIEW: {
    emoji: "💳",
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.12)",
    label: "Rent Review",
    desc: "Payment reviewed",
  },
  FINAL_SETTLEMENT_REVIEW_APPROVE: {
    emoji: "✅",
    color: "#10b981",
    bg: "rgba(16,185,129,0.12)",
    label: "Settlement ✓",
    desc: "Exit settlement approved",
  },
  FINAL_SETTLEMENT_REVIEW_REJECT: {
    emoji: "❌",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.12)",
    label: "Settlement ✗",
    desc: "Exit settlement rejected",
  },
  REFUND_COMPLETED_WITH_PROOF: {
    emoji: "💸",
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.12)",
    label: "Refund Done",
    desc: "Refund proof uploaded",
  },
  BED_CHANGE: {
    emoji: "🛏️",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    label: "Bed Change",
    desc: "Bed change processed",
  },
  COMPLAINT_UPDATE: {
    emoji: "💬",
    color: "#f97316",
    bg: "rgba(249,115,22,0.12)",
    label: "Complaint",
    desc: "Complaint status updated",
  },
  ABSENCE_UPDATE: {
    emoji: "✈️",
    color: "#14b8a6",
    bg: "rgba(20,184,166,0.12)",
    label: "Absence",
    desc: "Absence request updated",
  },
  FINAL_SETTLEMENT: {
    emoji: "📋",
    color: "#ec4899",
    bg: "rgba(236,72,153,0.12)",
    label: "Settlement",
    desc: "Settlement calculated",
  },
};

const ROLE_STYLE = {
  OWNER: { color: "#6366f1", bg: "rgba(99,102,241,0.1)" },
  WARDEN: { color: "#10b981", bg: "rgba(16,185,129,0.1)" },
};

const groupByDate = (logs) => {
  const groups = {};
  logs.forEach((log) => {
    const date = log.createdAt?.split("T")[0] ?? "Unknown";
    if (!groups[date]) groups[date] = [];
    groups[date].push(log);
  });
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
};

const fmtDate = (dateStr) => {
  if (!dateStr) return "Unknown";
  try {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

export default function AuditLog() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRole] = useState("ALL");
  const [expanded, setExpanded] = useState(null);

  const { data: logs, loading } = useApi("/owner/audit-logs", {
    showErrorToast: false,
  });

  const filtered = useMemo(
    () =>
      (logs ?? []).filter((l) => {
        const matchSearch =
          !search ||
          l.actionType?.toLowerCase().includes(search.toLowerCase()) ||
          l.entityType?.toLowerCase().includes(search.toLowerCase());
        const matchRole =
          roleFilter === "ALL" || l.performedByRole === roleFilter;
        return matchSearch && matchRole;
      }),
    [logs, search, roleFilter]
  );

  const groups = useMemo(() => groupByDate(filtered), [filtered]);

  return (
    <div className="space-y-5 stagger-children">
      {/* ── Hero ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 110 }}
      >
        <img
          src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&q=80"
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.25)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg,rgba(30,41,59,0.85),rgba(15,23,42,0.7))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-5">
          <div>
            <p className="text-white/60 text-xs uppercase tracking-widest">
              Admin
            </p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">
              Audit Log
            </h2>
            <p className="text-white/50 text-xs mt-1">
              All admin and warden actions
            </p>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-white/50 text-[11px]">Total records</p>
            <p className="text-white font-bold text-3xl leading-none">
              {filtered.length}
            </p>
          </div>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="flex flex-col sm:flex-row gap-3 animate-slide-up">
        <div className="relative flex-1">
          <Search
            size={14}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by action or entity..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-2xl"
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
            }}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={13} className="text-[var(--text-tertiary)] shrink-0" />
          {["ALL", "OWNER", "WARDEN"].map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className="px-3 py-2 rounded-xl text-xs font-bold transition-all"
              style={
                roleFilter === r
                  ? {
                      background: "var(--role-color)",
                      color: "#fff",
                      boxShadow: "0 4px 12px var(--role-glow)",
                    }
                  : {
                      background: "var(--bg-card)",
                      border: "1px solid var(--border)",
                      color: "var(--text-secondary)",
                    }
              }
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* ── Grouped timeline ── */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <SkeletonCard key={i} lines={2} />
          ))}
        </div>
      ) : !filtered.length ? (
        <EmptyState
          title="No audit records"
          message="Actions by owner and warden will appear here"
        />
      ) : (
        <div className="space-y-6 animate-slide-up">
          {groups.map(([date, dayLogs]) => (
            <div key={date}>
              {/* ── Date separator ── */}
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="h-px flex-1"
                  style={{ background: "var(--border)" }}
                />
                <span className="text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest whitespace-nowrap px-1">
                  {fmtDate(date)}
                </span>
                <div
                  className="h-px flex-1"
                  style={{ background: "var(--border)" }}
                />
              </div>

              <div className="space-y-2">
                {dayLogs.map((log, i) => {
                  const cfg = ACTION_CONFIG[log.actionType] ?? {
                    emoji: "⚡",
                    color: "#64748b",
                    bg: "rgba(100,116,139,0.1)",
                    label: log.actionType?.replace(/_/g, " ") ?? "Action",
                  };
                  const roleSt =
                    ROLE_STYLE[log.performedByRole] ?? ROLE_STYLE.OWNER;
                  const key = `${date}-${i}`;
                  const isExp = expanded === key;
                  const hasDiff = !!(log.oldValue || log.newValue);

                  return (
                    <div
                      key={key}
                      className={`rounded-2xl overflow-hidden transition-all ${
                        hasDiff ? "cursor-pointer hover:shadow-md" : ""
                      }`}
                      style={{
                        background: isExp ? `${cfg.color}08` : "var(--bg-card)",
                        border: `1px solid ${
                          isExp ? cfg.color + "30" : "var(--border)"
                        }`,
                      }}
                      onClick={() => hasDiff && setExpanded(isExp ? null : key)}
                    >
                      {/* ── Row ── */}
                      <div className="flex items-center gap-3 px-4 py-3.5">
                        {/* Emoji icon */}
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                          style={{ background: cfg.bg }}
                        >
                          {cfg.emoji}
                        </div>

                        {/* Text */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-[var(--text-primary)]">
                              {cfg.label}
                            </span>
                            {log.entityType && (
                              <span
                                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                                style={{
                                  background: "var(--bg-elevated)",
                                  color: "var(--text-tertiary)",
                                }}
                              >
                                {log.entityType}
                                {log.entityId ? ` #${log.entityId}` : ""}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <span
                              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                              style={{
                                background: roleSt.bg,
                                color: roleSt.color,
                              }}
                            >
                              {log.performedByRole}
                            </span>
                            <span className="flex items-center gap-1 text-[11px] text-[var(--text-tertiary)]">
                              <Clock size={10} />{" "}
                              {formatDateTime(log.createdAt)}
                            </span>
                          </div>
                        </div>

                        {hasDiff &&
                          (isExp ? (
                            <ChevronUp
                              size={14}
                              className="shrink-0 text-[var(--text-tertiary)]"
                            />
                          ) : (
                            <ChevronDown
                              size={14}
                              className="shrink-0 text-[var(--text-tertiary)]"
                            />
                          ))}
                      </div>

                      {/* ── Diff view ── */}
                      {isExp && hasDiff && (
                        <div
                          className="px-4 pb-4 animate-slide-up"
                          style={{ borderTop: `1px solid ${cfg.color}20` }}
                        >
                          <div className="grid grid-cols-2 gap-3 mt-3">
                            {/* Before */}
                            <div
                              className="rounded-xl overflow-hidden"
                              style={{
                                border: "1px solid rgba(239,68,68,0.2)",
                              }}
                            >
                              <div
                                className="px-3 py-1.5 flex items-center gap-1.5"
                                style={{
                                  background: "rgba(239,68,68,0.08)",
                                  borderBottom:
                                    "1px solid rgba(239,68,68,0.15)",
                                }}
                              >
                                <div className="w-2 h-2 rounded-full bg-red-500" />
                                <p className="text-[10px] font-bold uppercase tracking-widest text-red-400">
                                  Before
                                </p>
                              </div>
                              <div
                                className="px-3 py-3 font-mono text-sm text-red-400"
                                style={{ background: "rgba(239,68,68,0.04)" }}
                              >
                                {log.oldValue ?? "—"}
                              </div>
                            </div>

                            {/* After */}
                            <div
                              className="rounded-xl overflow-hidden"
                              style={{
                                border: "1px solid rgba(16,185,129,0.2)",
                              }}
                            >
                              <div
                                className="px-3 py-1.5 flex items-center gap-1.5"
                                style={{
                                  background: "rgba(16,185,129,0.08)",
                                  borderBottom:
                                    "1px solid rgba(16,185,129,0.15)",
                                }}
                              >
                                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                                  After
                                </p>
                              </div>
                              <div
                                className="px-3 py-3 font-mono text-sm text-emerald-400"
                                style={{ background: "rgba(16,185,129,0.04)" }}
                              >
                                {log.newValue ?? "—"}
                              </div>
                            </div>
                          </div>

                          {/* Meta */}
                          <div className="flex items-center gap-2 mt-2.5 text-[11px] text-[var(--text-tertiary)]">
                            <span>User #{log.performedByUserId}</span>
                            {log.targetUserId && (
                              <>
                                <ArrowRight size={11} />
                                <span>Target #{log.targetUserId}</span>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
