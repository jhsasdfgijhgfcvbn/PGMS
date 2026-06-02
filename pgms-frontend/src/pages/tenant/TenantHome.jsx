import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  IndianRupee,
  Calendar,
  MessageSquare,
  RefreshCw,
  LogOut,
  ArrowRight,
  Upload,
  TrendingUp,
  BedDouble,
  AlertCircle,
} from "lucide-react";
import { useApi } from "../../hooks/useApi";
import AuthContext from "../../auth/AuthContext";
import StatusBadge from "../../components/ui/StatusBadge";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { formatINR } from "../../utils/formatCurrency";
import { useCountUp } from "../../hooks/useCountUp";
import { STATIC_BASE } from "../../constants";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

// Unsplash room photos
const ROOM_PHOTOS = [
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200&q=80",
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&q=80",
  "https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=1200&q=80",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1200&q=80",
];
const roomPhoto = (rn, imgUrl) =>
  imgUrl
    ? `${STATIC_BASE}/${imgUrl}`
    : ROOM_PHOTOS[(rn?.charCodeAt(0) ?? 0) % ROOM_PHOTOS.length];

// ── Pending rent inline upload card ────────────────────────────────
const PendingRentCard = ({ rent, onUploaded }) => {
  const [uploading, setUploading] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      setUploading(true);
      await api.post(`/tenant/rents/${rent.rentId}/payment-proof`, fd);
      toast.success("Proof uploaded ✅");
      onUploaded?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const isRejected = rent.status === "REJECTED";

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        border: `1px solid ${
          isRejected ? "rgba(239,68,68,0.4)" : "rgba(239,68,68,0.25)"
        }`,
        background: "rgba(239,68,68,0.03)",
      }}
    >
      {/* Card header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div>
          <p className="text-sm font-bold text-[var(--text-primary)]">
            {rent.billingMonth}
          </p>
          <p className="text-xs text-[var(--text-tertiary)]">
            Room {rent.roomNumber ?? "—"} · Bed {rent.bedNumber ?? "—"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-[var(--text-primary)]">
            ₹{formatINR(rent.totalAmount)}
          </p>
          <StatusBadge status={rent.status} size="xs" />
        </div>
      </div>

      {isRejected && (
        <div
          className="mx-4 mb-2 flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-red-400"
          style={{
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.15)",
          }}
        >
          <AlertCircle size={12} /> Proof rejected — please re-upload
        </div>
      )}

      {/* Upload CTA */}
      <label
        className="flex items-center gap-3 mx-3 mb-3 px-4 py-3 rounded-2xl cursor-pointer transition-all active:scale-[0.98]"
        style={{
          background:
            "linear-gradient(135deg,rgba(239,68,68,0.85),rgba(185,28,28,0.8))",
        }}
      >
        <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
          {uploading ? (
            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <Upload size={14} className="text-white" />
          )}
        </div>
        <div>
          <p className="text-white font-semibold text-sm">
            {uploading ? "Uploading..." : "Upload payment proof"}
          </p>
          <p className="text-white/60 text-xs">JPG, PNG or PDF</p>
        </div>
        <input
          type="file"
          className="hidden"
          accept="image/*,.pdf"
          disabled={uploading}
          onChange={(e) => upload(e.target.files?.[0])}
        />
      </label>
    </div>
  );
};

// ── Quick action card ──────────────────────────────────────────────
const QuickAction = ({ icon, label, path, color, bg, badge, navigate }) => (
  <button
    onClick={() => navigate(path)}
    className="card card-clickable p-4 flex flex-col items-center gap-2.5 group"
  >
    <div className="relative">
      <div
        className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${bg}`}
      >
        <span style={{ color }}>{icon}</span>
      </div>
      {badge > 0 && (
        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-[9px] font-bold text-white">
          {badge}
        </div>
      )}
    </div>
    <span className="text-[11px] font-semibold text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors">
      {label}
    </span>
  </button>
);

// ── DAILY home ─────────────────────────────────────────────────────
const DailyHome = ({ data, user, navigate }) => {
  // joinDate comes from /profile (field: joinedDate)
  // dailyRate comes from /pricing/{month} (field: dailyRatePerPerson)
  const { data: profile } = useApi("/profile", { showErrorToast: false });
  const month = new Date().toISOString().slice(0, 7);
  const { data: pricing } = useApi(`/pricing/${month}`, {
    showErrorToast: false,
  });

  const joinDate = profile?.joinedDate ? new Date(profile.joinedDate) : null;
  const daysStayed = joinDate
    // eslint-disable-next-line react-hooks/purity
    ? Math.max(0, Math.floor((Date.now() - joinDate) / 86400000))+1
    : 0;
  const dailyRate = pricing?.dailyRatePerPerson ?? 0;
  const estBill = daysStayed * dailyRate;
  const animDays = useCountUp(daysStayed);
  const animBill = useCountUp(estBill);
  const photo = roomPhoto(data?.roomNumber, data?.roomImage);

  return (
    <div className="space-y-4 stagger-children">
      {/* ── Hero banner ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 200 }}
      >
        <img
          src={photo}
          className="w-full h-full object-cover scale-105"
          style={{ filter: "brightness(0.45)" }}
          alt=""
        />
        {/* Gradient overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)",
          }}
        />
        {/* Top badge */}
        <div className="absolute top-4 left-4">
          <span className="badge text-[10px] font-bold bg-violet-500/40 text-violet-200 backdrop-blur-sm">
            DAILY PLAN
          </span>
        </div>
        {/* Bottom content */}
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <p className="text-white/70 text-xs mb-0.5">Welcome back</p>
          <h2 className="text-white font-bold text-2xl leading-none">
            {user?.name?.split(" ")[0]}
          </h2>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1.5 text-white/60 text-xs">
              <BedDouble size={12} /> Room {data?.roomNumber ?? "—"} · Bed{" "}
              {data?.bedNumber ?? "—"}
            </div>
            <StatusBadge status={data?.tenantStatus} size="xs" />
          </div>
        </div>
      </div>

      {/* ── Stay stats ── */}
      <div className="grid grid-cols-2 gap-3 animate-slide-up">
        <div className="card p-5 text-center">
          <p className="text-4xl font-bold text-[var(--text-primary)] tabular-nums">
            {animDays}
          </p>
          <p className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wide mt-1">
            Days Stayed
          </p>
          {joinDate && (
            <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
              Since{" "}
              {joinDate.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
              })}
            </p>
          )}
        </div>
        <div
          className="card p-5 text-center relative overflow-hidden"
          style={{
            background: "rgba(139,92,246,0.06)",
            borderColor: "rgba(139,92,246,0.25)",
          }}
        >
          <div className="absolute inset-0 opacity-5 text-[80px] flex items-center justify-center select-none">
            ₹
          </div>
          <p
            className="text-3xl font-bold tabular-nums relative"
            style={{ color: "var(--role-color)" }}
          >
            ₹{animBill.toLocaleString("en-IN")}
          </p>
          <p className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wide mt-1">
            Est. Bill
          </p>
          <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
            {daysStayed}d × ₹{dailyRate}
          </p>
        </div>
      </div>

      {/* ── Exit CTA ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-slide-up"
        style={{ height: 100 }}
      >
        <img
          src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80"
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.3)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg,rgba(139,92,246,0.7),rgba(109,40,217,0.6))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-5">
          <div>
            <p className="text-white font-bold">Ready to check out?</p>
            <p className="text-white/60 text-xs mt-0.5">
              Bill finalised at exit
            </p>
          </div>
          <button
            onClick={() => navigate("/tenant/exit")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm text-white transition-all hover:scale-105 active:scale-95"
            style={{
              background: "rgba(255,255,255,0.2)",
              border: "1px solid rgba(255,255,255,0.3)",
              backdropFilter: "blur(8px)",
            }}
          >
            Manage Exit <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* ── Quick actions ── */}
      <div className="grid grid-cols-2 gap-3 animate-slide-up">
        <QuickAction
          icon={<MessageSquare size={18} />}
          label="Complaints"
          path="/tenant/complaints"
          color="#ef4444"
          bg="bg-red-500/10"
          navigate={navigate}
        />
        <QuickAction
          icon={<RefreshCw size={18} />}
          label="Bed Change"
          path="/tenant/bed-change"
          color="#3b82f6"
          bg="bg-blue-500/10"
          navigate={navigate}
        />
      </div>
    </div>
  );
};

// ── MONTHLY home ───────────────────────────────────────────────────
const MonthlyHome = ({ data, user, navigate }) => {
  const {
    data: rents,
    loading: rentsLoading,
    refetch,
  } = useApi("/tenant/rents");
  const photo = roomPhoto(data?.roomNumber, data?.roomImage);

  const pendingRents = (rents ?? []).filter(
    (r) => r.status === "PENDING" || r.status === "REJECTED"
  );
  const totalDue = pendingRents.reduce((s, r) => s + (r.totalAmount ?? 0), 0);

  return (
    <div className="space-y-4 stagger-children">
      {/* ── Hero banner ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 200 }}
      >
        <img
          src={photo}
          className="w-full h-full object-cover scale-105"
          style={{ filter: "brightness(0.45)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)",
          }}
        />
        {/* Top right — rent status */}
        <div className="absolute top-4 right-4">
          <StatusBadge status={data?.rentStatus} size="sm" />
        </div>
        {/* Bottom content */}
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <p className="text-white/70 text-xs mb-0.5">Welcome back</p>
          <h2 className="text-white font-bold text-2xl leading-none">
            {user?.name?.split(" ")[0]}
          </h2>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <span className="badge text-[10px] font-bold bg-blue-500/30 text-blue-200 backdrop-blur-sm">
              MONTHLY
            </span>
            <div className="flex items-center gap-1.5 text-white/60 text-xs">
              <BedDouble size={12} /> Room {data?.roomNumber ?? "—"} · Bed{" "}
              {data?.bedNumber ?? "—"}
            </div>
            <StatusBadge status={data?.tenantStatus} size="xs" />
          </div>
        </div>
      </div>

      {/* ── Pending rents ── */}
      {!rentsLoading && pendingRents.length > 0 && (
        <div className="animate-slide-up">
          <div className="flex items-center justify-between mb-2 px-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse-soft" />
              <p className="text-sm font-bold text-red-500">
                {pendingRents.length} pending payment
                {pendingRents.length > 1 ? "s" : ""}
              </p>
            </div>
            <p className="text-sm font-bold text-[var(--text-primary)]">
              ₹{formatINR(totalDue)} due
            </p>
          </div>
          <div className="space-y-3">
            {pendingRents.map((r) => (
              <PendingRentCard key={r.rentId} rent={r} onUploaded={refetch} />
            ))}
          </div>
        </div>
      )}

      {/* ── All paid banner ── */}
      {!rentsLoading &&
        pendingRents.length === 0 &&
        (rents?.length ?? 0) > 0 && (
          <div
            className="flex items-center gap-3 px-4 py-4 rounded-2xl animate-slide-up"
            style={{
              background: "rgba(16,185,129,0.05)",
              border: "1px solid rgba(16,185,129,0.2)",
            }}
          >
            <span className="text-2xl">🎉</span>
            <div className="flex-1">
              <p className="text-sm font-bold text-emerald-500">
                All rents paid!
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">
                No pending payments this month
              </p>
            </div>
            <button
              onClick={() => navigate("/tenant/rents")}
              className="text-xs font-semibold hover:opacity-70 transition-opacity"
              style={{ color: "var(--role-color)" }}
            >
              History →
            </button>
          </div>
        )}

      {/* ── Quick actions ── */}
      <div className="animate-slide-up">
        <p className="text-xs font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-3 px-1">
          Quick Access
        </p>
        <div className="grid grid-cols-4 gap-2">
          <QuickAction
            icon={<Calendar size={18} />}
            label="Absence"
            path="/tenant/absence"
            color="#3b82f6"
            bg="bg-blue-500/10"
            navigate={navigate}
          />
          <QuickAction
            icon={<MessageSquare size={18} />}
            label="Complaints"
            path="/tenant/complaints"
            color="#ef4444"
            bg="bg-red-500/10"
            navigate={navigate}
          />
          <QuickAction
            icon={<RefreshCw size={18} />}
            label="Bed"
            path="/tenant/bed-change"
            color="#8b5cf6"
            bg="bg-violet-500/10"
            navigate={navigate}
          />
          <QuickAction
            icon={<LogOut size={18} />}
            label="Exit"
            path="/tenant/exit"
            color="#f59e0b"
            bg="bg-amber-500/10"
            navigate={navigate}
          />
        </div>
      </div>

      {/* ── Finance links ── */}
      <div className="card overflow-hidden animate-slide-up">
        {[
          {
            icon: <IndianRupee size={17} />,
            label: "My Rents",
            sub: "View all payment history",
            path: "/tenant/rents",
            color: "var(--role-color)",
            bg: "var(--role-muted)",
          },
          {
            icon: <TrendingUp size={17} />,
            label: "Final Settlement",
            sub: "Exit billing and refunds",
            path: "/tenant/final-settlement",
            color: "#10b981",
            bg: "rgba(16,185,129,0.1)",
          },
        ].map((item, i, arr) => (
          <button
            key={item.label}
            onClick={() => navigate(item.path)}
            className="w-full flex items-center gap-4 px-4 py-4 transition-colors table-row-hover group"
            style={{
              borderBottom:
                i < arr.length - 1 ? "1px solid var(--border)" : "none",
            }}
          >
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
              style={{ background: item.bg, color: item.color }}
            >
              {item.icon}
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {item.label}
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">{item.sub}</p>
            </div>
            <ArrowRight
              size={15}
              className="text-[var(--text-tertiary)] group-hover:text-[var(--role-color)] transition-colors"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

// ── Main ──────────────────────────────────────────────────────────
export default function TenantHome() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const { data, loading } = useApi("/tenant/dashboard");

  if (loading || !data)
    return (
      <div className="space-y-4">
        <div className="skeleton rounded-2xl" style={{ height: 200 }} />
        <div className="grid grid-cols-2 gap-3">
          <div className="skeleton h-28 rounded-2xl" />
          <div className="skeleton h-28 rounded-2xl" />
        </div>
        <SkeletonCard lines={3} />
      </div>
    );

  return user?.tenantType === "DAILY" ? (
    <DailyHome data={data} user={user} navigate={navigate} />
  ) : (
    <MonthlyHome data={data} user={user} navigate={navigate} />
  );
}
