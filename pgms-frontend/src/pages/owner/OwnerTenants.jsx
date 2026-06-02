import { useState } from "react";
import { Search, MapPin, Phone } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import EmptyState from "../../components/ui/EmptyState";
import StatusBadge from "../../components/ui/StatusBadge";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { formatINR } from "../../utils/formatCurrency";

const AVATAR_COLORS = ["#6366f1","#10b981","#f59e0b","#ef4444","#8b5cf6","#14b8a6","#f97316","#3b82f6"];
const avatarColor = (name) => AVATAR_COLORS[(name?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

const STATUS_BORDER = {
  ACTIVE:                  "rgba(16,185,129,0.3)",
  NOTICE_PERIOD:           "rgba(245,158,11,0.3)",
  EXIT_PENDING_SETTLEMENT: "rgba(239,68,68,0.3)",
  EXIT_WITH_DUES:          "rgba(239,68,68,0.3)",
  EXITED:                  "rgba(100,116,139,0.3)",
  PENDING_ASSIGNMENT:      "rgba(245,158,11,0.3)",
};
const STATUS_BG = {
  ACTIVE:                  "rgba(16,185,129,0.03)",
  NOTICE_PERIOD:           "rgba(245,158,11,0.03)",
  EXIT_PENDING_SETTLEMENT: "rgba(239,68,68,0.03)",
  EXIT_WITH_DUES:          "rgba(239,68,68,0.03)",
  EXITED:                  "rgba(100,116,139,0.03)",
  PENDING_ASSIGNMENT:      "rgba(245,158,11,0.03)",
};

const FILTERS = [
  { label: "All",    value: "ALL",           color: "#6366f1" },
  { label: "Active", value: "ACTIVE",        color: "#10b981" },
  { label: "Notice", value: "NOTICE_PERIOD", color: "#f59e0b" },
  { label: "Exited", value: "EXITED",        color: "#ef4444" },
];

const StatTile = ({ emoji, label, value, color }) => (
  <div className="rounded-2xl p-4 flex items-center gap-3"
    style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
    <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0"
      style={{ background: `${color}15` }}>{emoji}</div>
    <div>
      <p className="text-xs text-[var(--text-tertiary)]">{label}</p>
      <p className="text-2xl font-bold text-[var(--text-primary)]">{value}</p>
    </div>
  </div>
);

export default function OwnerTenants() {
  const [search,    setSearch]    = useState("");
  const [activeTab, setActiveTab] = useState("ALL");
  const { data, loading } = useApi("/owner/tenants");

  const all = data?.data ?? [];
  const filtered = all.filter(t => {
    const matchSearch = !search || t.name?.toLowerCase().includes(search.toLowerCase());
    const matchTab    = activeTab === "ALL" || t.status === activeTab;
    return matchSearch && matchTab;
  });

  return (
    <div className="space-y-5 stagger-children">

      {/* ── Hero ── */}
      <div className="relative rounded-2xl overflow-hidden animate-fade-in" style={{ height: 110 }}>
        <img src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80"
          className="w-full h-full object-cover" style={{ filter: "brightness(0.3)" }} alt="" />
        <div className="absolute inset-0"
          style={{ background: "linear-gradient(135deg,rgba(99,102,241,0.65),rgba(79,70,229,0.4))" }} />
        <div className="absolute inset-0 flex items-center justify-between px-5">
          <div>
            <p className="text-white/70 text-xs">Overview</p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">Tenant Management</h2>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-white/60 text-xs">Total tenants</p>
            <p className="text-white font-bold text-3xl">{data?.total ?? "—"}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1,2,3,4].map(i => <div key={i} className="skeleton h-20 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 animate-slide-up">
          <StatTile emoji="👥" label="Total"  value={data?.total  ?? 0} color="#6366f1" />
          <StatTile emoji="✅" label="Active" value={data?.active ?? 0} color="#10b981" />
          <StatTile emoji="⏳" label="Notice" value={data?.notice ?? 0} color="#f59e0b" />
          <StatTile emoji="🚪" label="Exited" value={data?.exited ?? 0} color="#ef4444" />
        </div>
      )}

      {/* Search + filter chips */}
      <div className="flex flex-col sm:flex-row gap-3 animate-slide-up">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-2xl"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {FILTERS.map(f => (
            <button key={f.value} onClick={() => setActiveTab(f.value)}
              className="px-4 py-2 rounded-full text-xs font-bold transition-all"
              style={activeTab === f.value
                ? { background: f.color, color: "#fff", boxShadow: `0 4px 12px ${f.color}40` }
                : { background: "var(--bg-card)", color: "var(--text-secondary)", border: "1px solid var(--border)" }}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tenant cards */}
      {loading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <SkeletonCard key={i} lines={2} />)}</div>
      ) : !filtered.length ? (
        <EmptyState message="No tenants match your search" />
      ) : (
        <div className="space-y-3 animate-slide-up">
          <p className="text-xs text-[var(--text-tertiary)] px-1">{filtered.length} tenants</p>
          {filtered.map((t, i) => {
            const color  = avatarColor(t.name);
            const border = STATUS_BORDER[t.status] ?? "var(--border)";
            const bg     = STATUS_BG[t.status]     ?? "var(--bg-card)";
            return (
              <div key={t.id ?? i} className="rounded-2xl overflow-hidden transition-all hover:shadow-md"
                style={{ background: bg, border: `1px solid ${border}` }}>
                <div className="p-4 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-base font-bold text-white shrink-0"
                    style={{ background: color }}>
                    {t.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-[var(--text-primary)]">{t.name}</p>
                      <span className={`badge text-[10px] font-bold ${
                        t.tenantType === "DAILY" ? "bg-violet-500/10 text-violet-500" : "bg-blue-500/10 text-blue-500"
                      }`}>
                        {t.tenantType ?? "MONTHLY"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                      {(t.room || t.bed) && (
                        <span className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                          <MapPin size={10} /> Room {t.room ?? "—"} · Bed {t.bed ?? "—"}
                        </span>
                      )}
                      {t.phone && (
                        <span className="flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                          <Phone size={10} /> {t.phone}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    {t.rent && <p className="text-sm font-bold text-[var(--text-primary)]">₹{formatINR(t.rent)}</p>}
                    <StatusBadge status={t.status} size="xs" />
                    {t.rentStatus && <StatusBadge status={t.rentStatus} size="xs" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}