import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, RefreshCw, Eye } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import TabGroup from "../../components/ui/TabGroup";
import StatusBadge from "../../components/ui/StatusBadge";
import SideDrawer from "../../components/ui/SideDrawer";
import Row from "../../components/ui/Row";
import ImageLightbox from "../../components/ui/ImageLightbox";
import { SkeletonCard } from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import { formatINR } from "../../utils/formatCurrency";
import { STATIC_BASE } from "../../constants";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const STATUS_TABS = [
  { label: "Pending", value: "PENDING" },
  { label: "Submitted", value: "PAYMENT_SUBMITTED" },
  { label: "Paid", value: "PAID" },
];

const STATUS_STYLE = {
  PENDING: {
    color: "#ef4444",
    bg: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.25)",
    gradient:
      "linear-gradient(135deg,rgba(239,68,68,0.85),rgba(185,28,28,0.8))",
  },
  PAYMENT_SUBMITTED: {
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.25)",
    gradient:
      "linear-gradient(135deg,rgba(245,158,11,0.85),rgba(180,83,9,0.8))",
  },
  PAID: {
    color: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.25)",
    gradient:
      "linear-gradient(135deg,rgba(16,185,129,0.85),rgba(4,120,87,0.8))",
  },
  REJECTED: {
    color: "#dc2626",
    bg: "rgba(220,38,38,0.08)",
    border: "rgba(220,38,38,0.25)",
    gradient:
      "linear-gradient(135deg,rgba(220,38,38,0.85),rgba(185,28,28,0.8))",
  },
};

const AVATAR_COLORS = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
];

export default function MonthlyRents() {
  const navigate = useNavigate();
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [statusTab, setStatus] = useState("PENDING");
  const [generating, setGen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [submitting, setSub] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const {
    data: rents,
    loading,
    refetch,
  } = useApi(
    `/owner/rents?month=${month}&type=NORMAL&tenantType=MONTHLY&status=${statusTab}`
  );
  const { data: allRents } = useApi(
    `/owner/rents?month=${month}&type=NORMAL&tenantType=MONTHLY`,
    { showErrorToast: false }
  );
  const generated = (allRents?.length ?? 0) > 0;

  const generate = async () => {
    try {
      setGen(true);
      const res = await api.post("/owner/generate-rent", null, {
        params: { month },
      });
      toast.success(res.data);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setGen(false);
    }
  };

  const review = useCallback(
    async (action) => {
      if (!selected) return;
      try {
        setSub(true);
        await api.put(`/owner/rents/${selected.rentId}/review`, null, {
          params: { action },
        });
        toast.success(
          `Payment ${action === "CONFIRM" ? "confirmed ✅" : "rejected ❌"}`
        );
        setSelected(null);
        refetch();
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setSub(false);
      }
    },
    [selected, refetch]
  );

  const openLightbox = (path, name, month) =>
    setLightbox({ src: `${STATIC_BASE}${path}`, title: `${name} · ${month}` });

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
            <p className="text-white/70 text-xs">Finance</p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">
              Monthly Rents
            </h2>
          </div>
          <button
            onClick={() => navigate("/owner/finance")}
            className="md:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold text-white transition-all hover:scale-105"
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "1px solid rgba(255,255,255,0.25)",
              backdropFilter: "blur(8px)",
            }}
          >
            <ArrowLeft size={14} /> Back
          </button>
        </div>
      </div>

      {/* Generate control */}
      <div
        className="rounded-2xl p-4 flex flex-wrap gap-3 items-center animate-slide-up"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
        }}
      >
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="rounded-xl px-3 py-2 text-sm"
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
          }}
        />
        <button
          onClick={generate}
          disabled={generating || generated}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50 text-white hover:opacity-90"
          style={
            !generated
              ? {
                  background: "var(--role-color)",
                  boxShadow: "0 4px 12px var(--role-glow)",
                }
              : {
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border)",
                  color: "var(--text-secondary)",
                }
          }
        >
          {generating && (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          )}
          <RefreshCw size={14} />
          {generating
            ? "Generating..."
            : generated
            ? "Already Generated"
            : "Generate Rent"}
        </button>
      </div>

      {/* Tabs */}
      <div
        className="rounded-2xl p-3 animate-slide-up"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
        }}
      >
        <TabGroup
          tabs={STATUS_TABS}
          activeTab={statusTab}
          onChange={setStatus}
        />
      </div>

      {/* Rent list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonCard key={i} lines={2} />
          ))}
        </div>
      ) : !rents?.length ? (
        <EmptyState
          message={`No ${statusTab
            .replace("_", " ")
            .toLowerCase()} rents for ${month}`}
        />
      ) : (
        <div className="space-y-3 animate-slide-up">
          {(rents ?? []).map((r) => {
            const st = STATUS_STYLE[r.status] ?? STATUS_STYLE.PENDING;
            const color =
              AVATAR_COLORS[
                (r.tenantName?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length
              ];
            return (
              <div
                key={r.rentId}
                className="rounded-2xl overflow-hidden transition-all hover:shadow-md"
                style={{ background: st.bg, border: `1px solid ${st.border}` }}
              >
                <div className="p-4 flex items-center gap-3">
                  {/* Avatar */}
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-base font-bold text-white shrink-0"
                    style={{ background: color }}
                  >
                    {r.tenantName?.charAt(0).toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      {r.tenantName}
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                      Room {r.roomNumber ?? "—"} · Bed {r.bedNumber ?? "—"} ·{" "}
                      {r.billingMonth}
                    </p>
                  </div>

                  {/* Amount + status */}
                  <div className="text-right shrink-0">
                    <p className="text-base font-bold text-[var(--text-primary)]">
                      ₹{formatINR(r.totalAmount)}
                    </p>
                    <StatusBadge status={r.status} size="xs" />
                  </div>
                </div>

                {/* Action strip */}
                <div className="px-4 pb-4 flex gap-2">
                  {r.status === "PAYMENT_SUBMITTED" && (
                    <button
                      onClick={() => setSelected(r)}
                      className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white transition-all active:scale-[0.98]"
                      style={{ background: st.gradient }}
                    >
                      Review Proof →
                    </button>
                  )}
                  {r.status === "PAID" && r.paymentProofPath && (
                    <button
                      onClick={() =>
                        openLightbox(
                          r.paymentProofPath,
                          r.tenantName,
                          r.billingMonth
                        )
                      }
                      className="flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                      style={{
                        background: "rgba(16,185,129,0.1)",
                        color: "#10b981",
                        border: "1px solid rgba(16,185,129,0.2)",
                      }}
                    >
                      <Eye size={12} /> View Receipt
                    </button>
                  )}
                  {r.status === "PAID" && !r.paymentProofPath && (
                    <button
                      onClick={() => setSelected(r)}
                      className="flex-1 py-2.5 rounded-xl text-xs font-bold"
                      style={{
                        background: "var(--bg-elevated)",
                        color: "var(--text-tertiary)",
                      }}
                    >
                      View Details
                    </button>
                  )}
                  {r.status === "PENDING" && (
                    <div
                      className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-center text-[var(--text-tertiary)]"
                      style={{ background: "var(--bg-elevated)" }}
                    >
                      Awaiting payment
                    </div>
                  )}
                  {r.status === "REJECTED" && (
                    <div
                      className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-center text-red-400"
                      style={{ background: "rgba(239,68,68,0.08)" }}
                    >
                      Proof rejected
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <p className="text-xs text-[var(--text-tertiary)] text-center">
            {rents?.length} records
          </p>
        </div>
      )}

      {/* Review drawer */}
      {selected && (
        <SideDrawer
          title={
            selected.status === "PAID" ? "Payment Receipt" : "Review Payment"
          }
          onClose={() => setSelected(null)}
        >
          {selected.paymentProofPath ? (
            <div className="mb-5">
              <img
                src={`${STATIC_BASE}${selected.paymentProofPath}`}
                className="w-full rounded-xl cursor-zoom-in hover:opacity-95 transition-opacity mb-2"
                onClick={() =>
                  openLightbox(
                    selected.paymentProofPath,
                    selected.tenantName,
                    selected.billingMonth
                  )
                }
                alt="proof"
              />
              <button
                onClick={() =>
                  openLightbox(
                    selected.paymentProofPath,
                    selected.tenantName,
                    selected.billingMonth
                  )
                }
                className="flex items-center gap-1.5 text-xs font-medium hover:opacity-70"
                style={{ color: "var(--role-color)" }}
              >
                <Eye size={12} /> View full size
              </button>
            </div>
          ) : (
            <div
              className="rounded-xl py-10 text-center text-sm text-[var(--text-tertiary)] mb-5"
              style={{ background: "var(--bg-elevated)" }}
            >
              No proof uploaded yet
            </div>
          )}
          <div
            className="rounded-xl p-4 mb-5 space-y-0.5"
            style={{ background: "var(--bg-elevated)" }}
          >
            <Row label="Tenant" value={selected.tenantName} />
            <Row
              label="Room"
              value={`${selected.roomNumber ?? "—"} · Bed ${
                selected.bedNumber ?? "—"
              }`}
            />
            <Row label="Month" value={selected.billingMonth} />
            <Row
              label="Amount"
              value={`₹${formatINR(selected.totalAmount)}`}
              highlight
            />
          </div>
          {selected.status === "PAYMENT_SUBMITTED" && (
            <div className="flex gap-2">
              <button
                onClick={() => review("CONFIRM")}
                disabled={submitting}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                style={{
                  background: "linear-gradient(135deg,#10b981,#059669)",
                }}
              >
                {submitting ? "..." : "Confirm ✅"}
              </button>
              <button
                onClick={() => review("REJECT")}
                disabled={submitting}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                style={{
                  background: "linear-gradient(135deg,#ef4444,#dc2626)",
                }}
              >
                Reject ❌
              </button>
            </div>
          )}
          {selected.status === "PAID" && (
            <div
              className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold"
              style={{
                background: "rgba(16,185,129,0.08)",
                color: "#10b981",
                border: "1px solid rgba(16,185,129,0.2)",
              }}
            >
              ✅ Payment Confirmed
            </div>
          )}
        </SideDrawer>
      )}

      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          title={lightbox.title}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
