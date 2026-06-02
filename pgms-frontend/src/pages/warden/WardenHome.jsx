import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import {
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { useApi } from "../../hooks/useApi";
import AuthContext from "../../auth/AuthContext";
import ProgressBar from "../../components/ui/ProgressBar";

const REQUEST_ITEMS = [
  {
    key: "complaints",
    label: "Complaints",
    emoji: "💬",
    path: "/warden/complaints",
    color: "#ef4444",
    bg: "rgba(239,68,68,0.1)",
  },
  {
    key: "absences",
    label: "Absences",
    emoji: "✈️",
    path: "/warden/absences",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.1)",
  },
  {
    key: "bedChanges",
    label: "Bed Changes",
    emoji: "🛏️",
    path: "/warden/bed-change",
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.1)",
  },
];

export default function WardenHome() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const { data, loading } = useApi("/warden/home");

  const totalBeds =
    (data?.rooms?.occupiedBeds ?? 0) + (data?.rooms?.availableBeds ?? 0);
  const occupiedPct = totalBeds
    ? Math.round((data?.rooms?.occupiedBeds / totalBeds) * 100)
    : 0;
  const totalPending = data?.requests?.total ?? 0;

  return (
    <div className="space-y-5 stagger-children">
      {/* ── Hero ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 160 }}
      >
        <img
          src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1400&q=80"
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.3)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg,rgba(16,185,129,0.6),rgba(5,150,105,0.4))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-6">
          <div>
            <p className="text-white/70 text-sm">Welcome back</p>
            <h1 className="text-white font-bold text-3xl mt-0.5 leading-none">
              {user?.name?.split(" ")[0] ?? "Warden"} 👋
            </h1>
            <p className="text-white/55 text-xs mt-2">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-white/55 text-xs">Pending requests</p>
            <p
              className={`font-bold text-3xl mt-0.5 ${
                totalPending > 0 ? "text-amber-400" : "text-white"
              }`}
            >
              {totalPending}
            </p>
            <p className="text-white/55 text-xs mt-0.5">
              {totalPending === 0 ? "All caught up ✓" : "need attention"}
            </p>
          </div>
        </div>
      </div>

      {/* ── Stat cards ── */}
      {loading ? (
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 animate-slide-up">
          {[
            {
              emoji: "👥",
              label: "Tenants",
              value: data?.tenants?.total ?? 0,
              sub: `${data?.tenants?.active ?? 0} active`,
              color: "#6366f1",
              path: "/warden/tenants",
            },
            {
              emoji: "🏠",
              label: "Rooms",
              value: data?.rooms?.totalRooms ?? 0,
              sub: `${data?.rooms?.availableBeds ?? 0} beds free`,
              color: "#8b5cf6",
              path: "/warden/rooms",
            },
            {
              emoji: "⚡",
              label: "Pending",
              value: totalPending,
              sub: "requests",
              color: totalPending > 0 ? "#ef4444" : "#10b981",
              path: null,
            },
          ].map((s) => (
            <div
              key={s.label}
              onClick={() => s.path && navigate(s.path)}
              className={`rounded-2xl p-4 flex flex-col gap-2 ${
                s.path
                  ? "cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                  : ""
              } transition-all`}
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                style={{ background: `${s.color}15` }}
              >
                {s.emoji}
              </div>
              <div>
                <p className="text-2xl font-bold text-[var(--text-primary)]">
                  {s.value}
                </p>
                <p className="text-xs text-[var(--text-tertiary)]">{s.sub}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Occupancy + Requests ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-up">
        {/* Occupancy */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
          }}
        >
          <div className="relative h-12">
            <img
              src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80"
              className="w-full h-full object-cover"
              style={{ filter: "brightness(0.2)" }}
              alt=""
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg,rgba(139,92,246,0.7),rgba(139,92,246,0.3))",
              }}
            />
            <div className="absolute inset-0 flex items-center justify-between px-4">
              <p className="text-white font-bold text-sm">Bed Occupancy</p>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-white text-xs font-bold">
                <TrendingUp size={11} /> {occupiedPct}%
              </div>
            </div>
          </div>
          <div className="p-4 space-y-3">
            <ProgressBar
              value={data?.rooms?.occupiedBeds ?? 0}
              max={totalBeds || 1}
              showPercent={false}
              height="h-3"
            />
            <div className="flex justify-between text-xs">
              <span className="text-red-400 font-semibold">
                {data?.rooms?.occupiedBeds ?? 0} occupied
              </span>
              <span className="text-[var(--text-tertiary)]">
                {totalBeds} total
              </span>
              <span className="text-emerald-500 font-semibold">
                {data?.rooms?.availableBeds ?? 0} free
              </span>
            </div>
            <button
              onClick={() => navigate("/warden/rooms")}
              className="w-full py-2.5 rounded-xl text-xs font-bold transition-all hover:opacity-90"
              style={{
                background: "var(--role-muted)",
                color: "var(--role-color)",
              }}
            >
              Manage Rooms →
            </button>
          </div>
        </div>

        {/* Requests */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
          }}
        >
          <div className="relative h-12">
            <img
              src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80"
              className="w-full h-full object-cover"
              style={{ filter: "brightness(0.2)" }}
              alt=""
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg,rgba(239,68,68,0.6),rgba(239,68,68,0.3))",
              }}
            />
            <div className="absolute inset-0 flex items-center justify-between px-4">
              <p className="text-white font-bold text-sm">Pending Requests</p>
              <span className="px-2.5 py-1 rounded-full bg-white/20 text-white text-xs font-bold">
                {totalPending} total
              </span>
            </div>
          </div>
          <div className="p-4">
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-10 rounded-xl" />
                ))}
              </div>
            ) : totalPending === 0 ? (
              <div className="flex items-center gap-3 py-3">
                <span className="text-2xl">✅</span>
                <div>
                  <p className="text-sm font-bold text-emerald-500">
                    All caught up!
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)]">
                    No pending requests right now
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {REQUEST_ITEMS.map((item) => {
                  const count = data?.requests?.[item.key] ?? 0;
                  if (count === 0) return null;
                  return (
                    <div
                      key={item.key}
                      onClick={() => navigate(item.path)}
                      className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors hover:bg-[var(--bg-elevated)] group"
                    >
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0"
                        style={{ background: item.bg }}
                      >
                        {item.emoji}
                      </div>
                      <span className="flex-1 text-sm font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                        {item.label}
                      </span>
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                        style={{ background: item.color }}
                      >
                        {count}
                      </span>
                      <ArrowRight
                        size={13}
                        className="text-[var(--text-tertiary)] group-hover:text-[var(--role-color)] transition-colors"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Notice period */}
      {(data?.tenants?.notice ?? 0) > 0 && (
        <div className="relative rounded-2xl overflow-hidden animate-slide-up">
          <img
            src="https://images.unsplash.com/photo-1609220136736-443140cffec6?w=800&q=80"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: "brightness(0.2)" }}
            alt=""
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg,rgba(245,158,11,0.6),rgba(180,83,9,0.4))",
            }}
          />
          <div className="relative p-5 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">⏰</span>
                <p className="text-white font-bold">Notice Period</p>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white">
                  {data.tenants.notice} tenant
                  {data.tenants.notice > 1 ? "s" : ""}
                </span>
              </div>
              <p className="text-white/60 text-xs">
                {data.tenants.notice} tenant{data.tenants.notice > 1 ? "s" : ""}{" "}
                in notice period — review their finalization
              </p>
            </div>
            <button
              onClick={() => navigate("/warden/tenants")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white shrink-0"
              style={{
                background: "rgba(255,255,255,0.2)",
                border: "1px solid rgba(255,255,255,0.3)",
              }}
            >
              View <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
