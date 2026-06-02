import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { useApi } from "../../hooks/useApi";
import Modal from "../../components/ui/Modal";
import ProgressBar from "../../components/ui/ProgressBar";
import PricingForm from "../../components/forms/PricingForm";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { formatINR } from "../../utils/formatCurrency";
import { CHART_COLORS } from "../../constants";

const fmtAxis = (v) => {
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}K`;
  return `₹${v}`;
};

const StatCard = ({ emoji, label, value, color }) => (
  <div
    className="rounded-2xl p-4 flex items-center gap-3"
    style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
  >
    <div
      className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0"
      style={{ background: `${color}15` }}
    >
      {emoji}
    </div>
    <div className="min-w-0">
      <p className="text-xs text-[var(--text-tertiary)] truncate">{label}</p>
      <p className="text-lg font-bold text-[var(--text-primary)] truncate">
        {value}
      </p>
    </div>
  </div>
);

export default function OwnerFinance() {
  const navigate = useNavigate();
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [openPricing, setPricing] = useState(false);

  const { data, loading, refetch } = useApi(`/owner/finance?month=${month}`);

  const barData = data
    ? [
        { name: "Total", value: data.totalRent ?? 0, fill: CHART_COLORS.info },
        {
          name: "Paid",
          value: data.paidAmount ?? 0,
          fill: CHART_COLORS.success,
        },
        {
          name: "Pending",
          value: data.pendingAmount ?? 0,
          fill: CHART_COLORS.danger,
        },
        {
          name: "Food",
          value: data.foodTotal ?? 0,
          fill: CHART_COLORS.warning,
        },
        {
          name: "Utility",
          value: data.utilityTotal ?? 0,
          fill: CHART_COLORS.purple,
        },
      ]
    : [];

  const paidCount = data?.tenantsPaid ?? 0;
  const totalCount = (data?.tenantsPaid ?? 0) + (data?.tenantsPending ?? 0);
  const pct = totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-5 stagger-children">
      {/* ── Hero ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 110 }}
      >
        <img
          src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=80"
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.3)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg,rgba(99,102,241,0.65),rgba(79,70,229,0.45))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-5">
          <div>
            <p className="text-white/70 text-xs">Overview</p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">
              Finance
            </h2>
          </div>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="rounded-xl px-3 py-2 text-sm font-semibold"
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "1px solid rgba(255,255,255,0.25)",
              color: "white",
              backdropFilter: "blur(8px)",
            }}
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton h-20 rounded-2xl" />
            ))}
          </div>
          <SkeletonCard lines={3} />
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 animate-slide-up">
            <StatCard
              emoji="💰"
              label="Total Rent"
              value={`₹${formatINR(data?.totalRent)}`}
              color="#6366f1"
            />
            <StatCard
              emoji="✅"
              label="Collected"
              value={`₹${formatINR(data?.paidAmount)}`}
              color="#10b981"
            />
            <StatCard
              emoji="⏳"
              label="Pending"
              value={`₹${formatINR(data?.pendingAmount)}`}
              color="#ef4444"
            />
            <StatCard
              emoji="👥"
              label="Paid Tenants"
              value={paidCount}
              color="#10b981"
            />
            <StatCard
              emoji="🔴"
              label="Pending Tenants"
              value={data?.tenantsPending ?? 0}
              color="#ef4444"
            />
            <StatCard
              emoji="🍽️"
              label="Food Total"
              value={`₹${formatINR(data?.foodTotal)}`}
              color="#f59e0b"
            />
          </div>

          {/* Collection progress */}
          <div
            className="rounded-2xl overflow-hidden animate-slide-up"
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
            }}
          >
            <div className="relative h-12">
              <img
                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80"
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
                  Collection Progress — {month}
                </p>
                <span className="text-white font-bold text-sm">{pct}%</span>
              </div>
            </div>
            <div className="p-4 space-y-3">
              <ProgressBar
                value={paidCount}
                max={totalCount || 1}
                showPercent={false}
                height="h-3"
              />
              <div className="flex justify-between text-xs">
                <span className="text-emerald-500 font-bold">
                  {paidCount} paid
                </span>
                <span className="text-[var(--text-tertiary)]">
                  {totalCount} tenants
                </span>
                <span className="text-red-400 font-bold">
                  {totalCount - paidCount} pending
                </span>
              </div>
            </div>
          </div>

          {/* Chart */}
          <div
            className="rounded-2xl overflow-hidden animate-slide-up"
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
            }}
          >
            <div className="relative h-12">
              <img
                src="https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80"
                className="w-full h-full object-cover"
                style={{ filter: "brightness(0.2)" }}
                alt=""
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(90deg,rgba(59,130,246,0.7),rgba(59,130,246,0.3))",
                }}
              />
              <div className="absolute inset-0 flex items-center px-4">
                <p className="text-white font-bold text-sm">
                  Finance Breakdown
                </p>
              </div>
            </div>
            <div className="p-4">
              {barData.every((d) => d.value === 0) ? (
                <div className="flex items-center justify-center h-44 text-sm text-[var(--text-tertiary)]">
                  No data for {month}
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart
                    data={barData}
                    margin={{ top: 0, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      strokeOpacity={0.6}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: "var(--text-tertiary)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "var(--text-tertiary)" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={fmtAxis}
                      width={55}
                    />
                    <Tooltip
                      formatter={(v) => [`₹${formatINR(v)}`, ""]}
                      contentStyle={{
                        borderRadius: 10,
                        fontSize: 12,
                        border: "1px solid var(--border)",
                        background: "var(--bg-card)",
                        color: "var(--text-primary)",
                      }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {barData.map((d, i) => (
                        <Cell key={i} fill={d.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Action cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 animate-slide-up">
            {[
              {
                emoji: "⚙️",
                title: "Pricing Config",
                desc: "Set rates for this month",
                action: () => setPricing(true),
                color: "#6366f1",
              },
              {
                emoji: "📅",
                title: "Monthly Rents",
                desc: "Generate & review payments",
                action: () => navigate("/owner/rent/monthly"),
                color: "#10b981",
              },
              {
                emoji: "🚪",
                title: "Final Settlements",
                desc: "Handle exit & refunds",
                action: () => navigate("/owner/rent/final"),
                color: "#8b5cf6",
              },
            ].map((a) => (
              <div
                key={a.title}
                onClick={a.action}
                className="rounded-2xl p-4 flex items-center gap-3 cursor-pointer group transition-all hover:shadow-md active:scale-[0.98]"
                style={{
                  background: `${a.color}08`,
                  border: `1px solid ${a.color}25`,
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 transition-transform group-hover:scale-110"
                  style={{ background: `${a.color}15` }}
                >
                  {a.emoji}
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {a.title}
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)]">
                    {a.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {openPricing && (
        <Modal title="Pricing Configuration" onClose={() => setPricing(false)}>
          <PricingForm
            onSuccess={() => {
              setPricing(false);
              refetch();
            }}
          />
        </Modal>
      )}
    </div>
  );
}
