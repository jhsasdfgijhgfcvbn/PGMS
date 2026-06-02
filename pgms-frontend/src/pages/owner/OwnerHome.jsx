import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, TrendingUp, CheckCircle2 } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import AuthContext from "../../auth/AuthContext";
import ProgressBar from "../../components/ui/ProgressBar";
import { formatINR } from "../../utils/formatCurrency";

const HERO =
  "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1400&q=80";

const StatCard = ({ emoji, label, value, color, onClick }) => (
  <div
    onClick={onClick}
    className={`rounded-2xl p-4 flex items-center gap-4 ${
      onClick ? "cursor-pointer hover:scale-[1.02] active:scale-[0.98]" : ""
    } transition-all`}
    style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
  >
    <div
      className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
      style={{ background: `${color}15` }}
    >
      {emoji}
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-xs text-[var(--text-tertiary)]">{label}</p>
      <p className="text-2xl font-bold text-[var(--text-primary)] truncate">
        {value}
      </p>
    </div>
    {onClick && (
      <ArrowRight size={15} className="text-[var(--text-tertiary)] shrink-0" />
    )}
  </div>
);

const QuickCard = ({ emoji, title, desc, path, color, badge }) => {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(path)}
      className="relative rounded-2xl overflow-hidden cursor-pointer group transition-all hover:shadow-xl active:scale-[0.98]"
      style={{ background: `${color}06`, border: `1px solid ${color}25` }}
    >
      <div className="p-4 flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 transition-transform group-hover:scale-110"
          style={{ background: `${color}15` }}
        >
          {emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-bold text-[var(--text-primary)]">
              {title}
            </p>
            {badge > 0 && (
              <span
                className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white"
                style={{ background: color }}
              >
                {badge}
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{desc}</p>
        </div>
        <ArrowRight
          size={14}
          className="text-[var(--text-tertiary)] group-hover:translate-x-1 transition-transform shrink-0"
        />
      </div>
    </div>
  );
};

export default function OwnerHome() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const { data, loading } = useApi("/owner/home");

  const month = new Date().toISOString().slice(0, 7);
  const { data: finance } = useApi(`/owner/finance?month=${month}`, {
    showErrorToast: false,
  });
  const { data: tenantData } = useApi("/owner/tenants", {
    showErrorToast: false,
  });

  // Notice tenants from /owner/tenants
  const noticeTenants = (tenantData?.data ?? []).filter(
    (t) => t.status === "NOTICE_PERIOD"
  );
  const noticeCount = noticeTenants.length;

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const paidCount = finance?.tenantsPaid ?? 0;
  const totalCount =
    (finance?.tenantsPaid ?? 0) + (finance?.tenantsPending ?? 0);
  const collectedPct =
    totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-5 stagger-children">
      {/* ── Hero banner ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 170 }}
      >
        <img
          src={HERO}
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.35)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg,rgba(99,102,241,0.65),rgba(79,70,229,0.45))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-6">
          <div>
            <p className="text-white/70 text-sm">{greeting}</p>
            <h1 className="text-white font-bold text-3xl mt-0.5 leading-none">
              {user?.name?.split(" ")[0] ?? "Owner"} 👋
            </h1>
            <p className="text-white/55 text-xs mt-2">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
          {!loading && (
            <div className="text-right hidden sm:block">
              <p className="text-white/55 text-xs">Collected this month</p>
              <p className="text-white font-bold text-2xl mt-0.5">
                ₹{formatINR(finance?.paidAmount ?? 0)}
              </p>
              <p className="text-white/55 text-xs mt-0.5">
                of ₹{formatINR(finance?.totalRent ?? 0)} total
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Stat cards ── */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-24 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 animate-slide-up">
          <StatCard
            emoji="👥"
            label="Total Tenants"
            value={data?.tenants ?? 0}
            color="#6366f1"
            onClick={() => navigate("/owner/tenants")}
          />
          <StatCard
            emoji="🛡️"
            label="Wardens"
            value={data?.wardens ?? 0}
            color="#10b981"
            onClick={() => navigate("/owner/wardens")}
          />
          <StatCard
            emoji="🏠"
            label="Rooms"
            value={data?.rooms ?? 0}
            color="#8b5cf6"
            onClick={() => navigate("/owner/rooms")}
          />
          <StatCard
            emoji="💰"
            label="Pending Amount"
            value={`₹${formatINR(data?.pendingAmount ?? 0)}`}
            color="#ef4444"
            onClick={() => navigate("/owner/finance")}
          />
        </div>
      )}

      {/* ── Collection + Notice period ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-up">
        {/* Collection progress with gradient strip */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
          }}
        >
          <div className="relative h-14">
            <img
              src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80"
              className="w-full h-full object-cover"
              style={{ filter: "brightness(0.2)" }}
              alt=""
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg,rgba(99,102,241,0.7),rgba(99,102,241,0.3))",
              }}
            />
            <div className="absolute inset-0 flex items-center justify-between px-4">
              <p className="text-white font-bold text-sm">
                Rent Collection — {month}
              </p>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-white/20 text-white">
                <TrendingUp size={11} /> {collectedPct}%
              </div>
            </div>
          </div>
          <div className="p-4 space-y-3">
            <ProgressBar
              value={paidCount}
              max={totalCount || 1}
              showPercent={false}
              height="h-2.5"
            />
            <div className="flex justify-between text-xs">
              <span className="text-emerald-500 font-bold">
                {paidCount} paid
              </span>
              <span className="text-[var(--text-tertiary)]">
                {totalCount} total
              </span>
              <span className="text-red-400 font-bold">
                {totalCount - paidCount} pending
              </span>
            </div>
            <button
              onClick={() => navigate("/owner/rent/monthly")}
              className="w-full py-2.5 rounded-xl text-xs font-bold transition-all hover:opacity-90"
              style={{
                background: "var(--role-muted)",
                color: "var(--role-color)",
              }}
            >
              Review Payments →
            </button>
          </div>
        </div>

        {/* Notice period */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
          }}
        >
          <div className="relative h-14">
            <img
              src="https://images.unsplash.com/photo-1609220136736-443140cffec6?w=800&q=80"
              className="w-full h-full object-cover"
              style={{ filter: "brightness(0.2)" }}
              alt=""
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg,rgba(245,158,11,0.7),rgba(245,158,11,0.3))",
              }}
            />
            <div className="absolute inset-0 flex items-center justify-between px-4">
              <p className="text-white font-bold text-sm">Notice Period</p>
              {noticeCount > 0 && (
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/20 text-white">
                  {noticeCount} {noticeCount > 1 ? "tenants" : "tenant"}
                </span>
              )}
            </div>
          </div>
          <div className="p-4 flex flex-col items-center justify-center py-5 gap-2">
            {!noticeTenants.length ? (
              <>
                <CheckCircle2 size={28} className="text-emerald-500" />
                <p className="text-sm font-bold text-emerald-500">All clear</p>
                <p className="text-xs text-[var(--text-tertiary)]">
                  No tenants on notice
                </p>
              </>
            ) : (
              <>
                <p className="text-5xl font-bold text-amber-500">
                  {noticeCount}
                </p>
                <p className="text-sm font-semibold text-[var(--text-secondary)]">
                  tenant{noticeCount > 1 ? "s" : ""} on notice period
                </p>
                <button
                  onClick={() => navigate("/owner/tenants")}
                  className="mt-1 w-full py-2.5 rounded-xl text-xs font-bold transition-all hover:opacity-90"
                  style={{
                    background: "rgba(245,158,11,0.1)",
                    color: "#f59e0b",
                    border: "1px solid rgba(245,158,11,0.2)",
                  }}
                >
                  View Tenants →
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Quick actions ── */}
      <div className="animate-slide-up">
        <p className="text-xs font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-3">
          Quick Actions
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <QuickCard
            emoji="📋"
            title="Review Payments"
            desc="Approve or reject submitted proofs"
            path="/owner/rent/monthly"
            color="#f59e0b"
            badge={finance?.tenantsPending ?? 0}
          />
          <QuickCard
            emoji="🚪"
            title="Final Settlements"
            desc="Handle exit settlements & refunds"
            path="/owner/rent/final"
            color="#8b5cf6"
          />
          <QuickCard
            emoji="🏠"
            title="Room Management"
            desc="Add rooms, manage beds and photos"
            path="/owner/rooms"
            color="#3b82f6"
          />
          <QuickCard
            emoji="🔍"
            title="Audit Log"
            desc="Track all admin actions"
            path="/owner/audit"
            color="#64748b"
          />
        </div>
      </div>
    </div>
  );
}
