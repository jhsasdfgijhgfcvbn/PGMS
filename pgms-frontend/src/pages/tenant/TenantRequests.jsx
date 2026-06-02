import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import AuthContext from "../../auth/AuthContext";
import { ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import StatusBadge from "../../components/ui/StatusBadge";
import { formatDateTime } from "../../utils/formatDate";

// Full-bleed background images per section
const SECTION_IMAGES = {
  complaints:
    "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&q=80",
  absences:
    "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80",
  bedChanges:
    "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80",
};

const SECTIONS = [
  {
    key: "complaints",
    label: "Complaints",
    sub: "Report maintenance or service issues",
    path: "/tenant/complaints",
    emoji: "🛠️",
    color: "#ef4444",
    countKey: "openCount",
    countLabel: "open",
  },
  {
    key: "absences",
    label: "Absence",
    sub: "Register absence to reduce food charges",
    path: "/tenant/absence",
    emoji: "✈️",
    color: "#3b82f6",
    countKey: "pendingCount",
    countLabel: "pending",
  },
  {
    key: "bedChanges",
    label: "Bed Change",
    sub: "Request a different room or sharing",
    path: "/tenant/bed-change",
    emoji: "🛏️",
    color: "#8b5cf6",
    countKey: "pendingCount",
    countLabel: "pending",
  },
];

const getLatestText = (key, latest) => {
  if (!latest) return null;
  if (key === "complaints")
    return {
      title: latest.title,
      sub: formatDateTime(latest.createdAt),
      status: latest.status,
    };
  if (key === "absences")
    return {
      title: `${latest.fromDate} → ${latest.toDate}`,
      sub: `${latest.totalDays} days`,
      status: latest.status,
    };
  return {
    title: `${latest.preferredSharing} Sharing`,
    sub: "Latest request",
    status: latest.status,
  };
};

export default function TenantRequests() {
  const { user } = useContext(AuthContext);
  const isDaily = user?.tenantType === "DAILY";
  const navigate = useNavigate();

  const { data: complaints } = useApi("/tenant/complaints", {
    showErrorToast: false,
  });
  const { data: absences } = useApi("/tenant/absences", {
    showErrorToast: false,
  });
  const { data: bedChanges } = useApi("/tenant/bed-change-requests", {
    showErrorToast: false,
  });

  const openComplaints = (complaints ?? []).filter(
    (c) => c.status !== "RESOLVED"
  ).length;
  const pendingAbsences = (absences ?? []).filter(
    (a) => a.status === "REQUESTED"
  ).length;
  const pendingBedChanges = (bedChanges ?? []).filter(
    (b) => b.status === "REQUESTED"
  ).length;
  const totalPending = openComplaints + pendingAbsences + pendingBedChanges;

  const dataMap = {
    complaints: {
      list: complaints,
      openCount: openComplaints,
      latest: complaints?.[0],
    },
    absences: {
      list: absences,
      pendingCount: pendingAbsences,
      latest: absences?.[0],
    },
    bedChanges: {
      list: bedChanges,
      pendingCount: pendingBedChanges,
      latest: bedChanges?.[0],
    },
  };

  return (
    <div className="space-y-4 stagger-children">
      {/* Header */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          My Requests
        </h2>
        <p className="text-sm text-[var(--text-tertiary)] mt-0.5">
          Complaints · Absences · Bed Changes
        </p>
      </div>

      {/* Summary banner */}
      <div className="animate-slide-up">
        {totalPending > 0 ? (
          <div
            className="flex items-center gap-3 px-4 py-3.5 rounded-2xl"
            style={{
              background: "var(--role-muted)",
              border: "1px solid var(--role-color)",
            }}
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: "var(--role-color)" }}
            >
              <AlertCircle size={16} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">
                {totalPending} pending request{totalPending > 1 ? "s" : ""}
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">
                Tap a section to manage
              </p>
            </div>
          </div>
        ) : (
          <div
            className="flex items-center gap-3 px-4 py-3.5 rounded-2xl"
            style={{
              background: "rgba(16,185,129,0.05)",
              border: "1px solid rgba(16,185,129,0.2)",
            }}
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
              <CheckCircle2 size={16} className="text-emerald-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-500">
                All caught up!
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">
                No pending requests right now
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Full-image section cards ── */}
      <div className="space-y-4 animate-slide-up">
        {SECTIONS.filter((s) => !(s.key === "absences" && isDaily)).map((s) => {
          const d = dataMap[s.key];
          const count = d?.[s.countKey] ?? 0;
          const total = d?.list?.length ?? 0;
          const latest = d?.latest;
          const latestInfo = getLatestText(s.key, latest);
          const img = SECTION_IMAGES[s.key];

          return (
            <div
              key={s.key}
              onClick={() => navigate(s.path)}
              className="rounded-2xl overflow-hidden cursor-pointer group active:scale-[0.99] transition-all hover:shadow-xl"
            >
              {/* ── Full bleed image area ── */}
              <div className="relative h-32">
                <img
                  src={img}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  style={{ filter: "brightness(0.35)" }}
                  alt={s.label}
                />
                {/* Color gradient overlay */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(135deg, ${s.color}80, ${s.color}30)`,
                  }}
                />

                {/* Content on image */}
                <div className="absolute inset-0 flex items-center justify-between px-5">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                      style={{
                        background: "rgba(255,255,255,0.15)",
                        backdropFilter: "blur(8px)",
                      }}
                    >
                      {s.emoji}
                    </div>
                    <div>
                      <p className="text-white font-bold text-base">
                        {s.label}
                      </p>
                      <p className="text-white/70 text-xs">{s.sub}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {count > 0 && (
                      <div
                        className="px-2.5 py-1 rounded-full text-[11px] font-bold text-white"
                        style={{ background: s.color }}
                      >
                        {count} {s.countLabel}
                      </div>
                    )}
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center transition-transform group-hover:translate-x-1"
                      style={{ background: "rgba(255,255,255,0.2)" }}
                    >
                      <ArrowRight size={14} className="text-white" />
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Latest item row ── */}
              <div
                style={{
                  background: `linear-gradient(to bottom, ${s.color}12, ${s.color}06)`,
                  borderTop: `1px solid ${s.color}25`,
                  borderLeft: `1px solid ${s.color}25`,
                  borderRight: `1px solid ${s.color}25`,
                  borderBottom: `1px solid ${s.color}25`,
                  borderTopLeftRadius: 0,
                  borderTopRightRadius: 0,
                  borderBottomLeftRadius: 16,
                  borderBottomRightRadius: 16,
                }}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                {latestInfo ? (
                  <>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {latestInfo.title}
                      </p>
                      <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
                        {latestInfo.sub}
                      </p>
                    </div>
                    <StatusBadge status={latestInfo.status} size="xs" />
                  </>
                ) : (
                  <p className="text-xs text-[var(--text-tertiary)]">
                    {total > 0
                      ? `${total} total`
                      : "No requests yet — tap to create"}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 animate-slide-up">
        {[
          { v: complaints?.length ?? 0, label: "Complaints", color: "#ef4444" },
          ...(!isDaily
            ? [
                {
                  v: absences?.length ?? 0,
                  label: "Absences",
                  color: "#3b82f6",
                },
              ]
            : []),
          {
            v: bedChanges?.length ?? 0,
            label: "Bed Changes",
            color: "#8b5cf6",
          },
        ].map((s, i) => (
          <div key={i} className="card p-4 text-center">
            <p className="text-2xl font-bold" style={{ color: s.color }}>
              {s.v}
            </p>
            <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5 leading-tight">
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
