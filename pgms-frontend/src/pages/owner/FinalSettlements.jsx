import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, Upload } from "lucide-react";
import { useApi } from "../../hooks/useApi";
import TabGroup from "../../components/ui/TabGroup";
import StatusBadge from "../../components/ui/StatusBadge";
import SideDrawer from "../../components/ui/SideDrawer";
import Row from "../../components/ui/Row";
import ImageLightbox from "../../components/ui/ImageLightBox";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { formatINR } from "../../utils/formatCurrency";
import { STATIC_BASE } from "../../constants";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const TENANT_TABS = [
  { label: "Monthly", value: "MONTHLY" },
  { label: "Daily", value: "DAILY" },
];
const STATUS_TABS = [
  { label: "Exit With Dues", value: "EXIT_WITH_DUES" },
  { label: "Refund Pending", value: "REFUND_PENDING" },
  { label: "Completed", value: "COMPLETED" },
];

const STATUS_STYLE = {
  PENDING: {
    color: "#ef4444",
    bg: "rgba(239,68,68,0.06)",
    border: "rgba(239,68,68,0.2)",
  },
  PAYMENT_SUBMITTED: {
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.06)",
    border: "rgba(245,158,11,0.2)",
  },
  PAID: {
    color: "#10b981",
    bg: "rgba(16,185,129,0.06)",
    border: "rgba(16,185,129,0.2)",
  },
  REFUND_PENDING: {
    color: "#8b5cf6",
    bg: "rgba(139,92,246,0.06)",
    border: "rgba(139,92,246,0.2)",
  },
  REFUND_COMPLETED: {
    color: "#10b981",
    bg: "rgba(16,185,129,0.06)",
    border: "rgba(16,185,129,0.2)",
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

export default function FinalSettlements() {
  const navigate = useNavigate();
  const [tenantType, setType] = useState("MONTHLY");
  const [statusTab, setStatus] = useState("EXIT_WITH_DUES");
  const [selected, setSelected] = useState(null);
  const [mode, setMode] = useState("review");
  const [refundFile, setFile] = useState(null);
  const [submitting, setSub] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const {
    data: rawRents,
    loading,
    refetch,
  } = useApi(`/owner/rents?type=FINAL_SETTLEMENT&tenantType=${tenantType}`);

  const rents = (rawRents ?? []).filter((r) => {
    if (statusTab === "EXIT_WITH_DUES")
      return r.status === "PENDING" || r.status === "PAYMENT_SUBMITTED";
    if (statusTab === "REFUND_PENDING") return r.status === "REFUND_PENDING";
    if (statusTab === "COMPLETED")
      return r.status === "PAID" || r.status === "REFUND_COMPLETED";
    return true;
  });

  const reviewSettlement = useCallback(
    async (action) => {
      try {
        setSub(true);
        await api.put(
          `/owner/rents/${selected.rentId}/final-settlement-review`,
          null,
          { params: { action } }
        );
        toast.success(`Settlement ${action.toLowerCase()}d`);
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

  const submitRefund = useCallback(async () => {
    if (!refundFile) return toast.error("Select a file");
    const fd = new FormData();
    fd.append("file", refundFile);
    try {
      setSub(true);
      await api.put(`/owner/rents/${selected.rentId}/refund-proof`, fd);
      toast.success("Refund proof submitted ✅");
      setSelected(null);
      setFile(null);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSub(false);
    }
  }, [selected, refundFile, refetch]);

  const openLightbox = (path, name) =>
    setLightbox({
      src: `${STATIC_BASE}${path}`,
      title: `${name} · Settlement Proof`,
    });

  return (
    <div className="space-y-5 stagger-children">
      {/* ── Hero ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 110 }}
      >
        <img
          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80"
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.3)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg,rgba(139,92,246,0.65),rgba(109,40,217,0.45))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-5">
          <div>
            <p className="text-white/70 text-xs">Finance</p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">
              Final Settlements
            </h2>
          </div>
          <button
            onClick={() => navigate("/owner/finance")}
            className="md:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold text-white"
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

      {/* Tabs */}
      <div
        className="rounded-2xl p-4 space-y-3 animate-slide-up"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
        }}
      >
        <TabGroup
          tabs={TENANT_TABS}
          activeTab={tenantType}
          onChange={setType}
          color="blue"
        />
        <TabGroup
          tabs={STATUS_TABS}
          activeTab={statusTab}
          onChange={setStatus}
        />
      </div>

      {/* Settlement cards */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <SkeletonCard key={i} lines={2} />
          ))}
        </div>
      ) : !rents.length ? (
        <EmptyState message="No settlements for selected filters" />
      ) : (
        <div className="space-y-3 animate-slide-up">
          {rents.map((r) => {
            const st = STATUS_STYLE[r.status] ?? STATUS_STYLE.PENDING;
            const color =
              AVATAR_COLORS[
                (r.tenantName?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length
              ];
            const isRefund = r.totalAmount < 0;

            return (
              <div
                key={r.rentId}
                className="rounded-2xl overflow-hidden transition-all hover:shadow-md"
                style={{ background: st.bg, border: `1px solid ${st.border}` }}
              >
                <div className="p-4 flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-base font-bold text-white shrink-0"
                    style={{ background: color }}
                  >
                    {r.tenantName?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      {r.tenantName}
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                      {r.billingMonth}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-base font-bold ${
                        isRefund
                          ? "text-violet-500"
                          : "text-[var(--text-primary)]"
                      }`}
                    >
                      {isRefund ? "↩ " : ""}₹
                      {formatINR(Math.abs(r.totalAmount))}
                    </p>
                    <StatusBadge status={r.status} size="xs" />
                  </div>
                </div>

                {/* Action strip */}
                <div className="px-4 pb-4 flex gap-2">
                  {r.status === "PAYMENT_SUBMITTED" && (
                    <button
                      onClick={() => {
                        setSelected(r);
                        setMode("review");
                      }}
                      className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white"
                      style={{
                        background: "linear-gradient(135deg,#f59e0b,#d97706)",
                      }}
                    >
                      Review Proof →
                    </button>
                  )}
                  {r.status === "REFUND_PENDING" && (
                    <button
                      onClick={() => {
                        setSelected(r);
                        setMode("refund");
                      }}
                      className="flex-1 py-2.5 rounded-xl text-xs font-bold text-white"
                      style={{
                        background: "linear-gradient(135deg,#8b5cf6,#7c3aed)",
                      }}
                    >
                      Upload Refund →
                    </button>
                  )}
                  {(r.status === "PAID" || r.status === "REFUND_COMPLETED") &&
                    r.paymentProofPath && (
                      <button
                        onClick={() =>
                          openLightbox(r.paymentProofPath, r.tenantName)
                        }
                        className="flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                        style={{
                          background: "rgba(16,185,129,0.1)",
                          color: "#10b981",
                          border: "1px solid rgba(16,185,129,0.2)",
                        }}
                      >
                        <Eye size={12} /> View Proof
                      </button>
                    )}
                </div>
              </div>
            );
          })}
          <p className="text-xs text-[var(--text-tertiary)] text-center">
            {rents.length} records
          </p>
        </div>
      )}

      {/* Review drawer */}
      {selected && mode === "review" && (
        <SideDrawer
          title="Review Settlement"
          onClose={() => {
            setSelected(null);
            setFile(null);
          }}
        >
          {selected.paymentProofPath ? (
            <div className="mb-5">
              <img
                src={`${STATIC_BASE}${selected.paymentProofPath}`}
                className="w-full rounded-xl cursor-zoom-in hover:opacity-95 mb-2"
                onClick={() =>
                  openLightbox(selected.paymentProofPath, selected.tenantName)
                }
                alt="Proof"
              />
              <button
                onClick={() =>
                  openLightbox(selected.paymentProofPath, selected.tenantName)
                }
                className="flex items-center gap-1.5 text-xs font-medium hover:opacity-70"
                style={{ color: "var(--role-color)" }}
              >
                <Eye size={12} /> View full size
              </button>
            </div>
          ) : (
            <div
              className="rounded-xl py-8 text-center text-sm text-[var(--text-tertiary)] mb-5"
              style={{ background: "var(--bg-elevated)" }}
            >
              No proof uploaded
            </div>
          )}
          <div
            className="rounded-xl p-4 mb-5 space-y-0.5"
            style={{ background: "var(--bg-elevated)" }}
          >
            <Row label="Tenant" value={selected.tenantName} />
            <Row label="Month" value={selected.billingMonth} />
            <Row
              label={selected.totalAmount < 0 ? "Refund Due" : "Total Due"}
              value={`₹${formatINR(Math.abs(selected.totalAmount))}`}
              highlight
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => reviewSettlement("APPROVE")}
              disabled={submitting}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}
            >
              Approve ✅
            </button>
            <button
              onClick={() => reviewSettlement("REJECT")}
              disabled={submitting}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#ef4444,#dc2626)" }}
            >
              Reject ❌
            </button>
          </div>
        </SideDrawer>
      )}

      {/* Refund drawer */}
      {selected && mode === "refund" && (
        <SideDrawer
          title="Upload Refund Proof"
          onClose={() => {
            setSelected(null);
            setFile(null);
          }}
        >
          <div
            className="rounded-xl p-4 mb-5"
            style={{
              background: "rgba(139,92,246,0.06)",
              border: "1px solid rgba(139,92,246,0.2)",
            }}
          >
            <p className="text-sm font-bold text-violet-500">
              Refund: ₹{formatINR(Math.abs(selected.totalAmount))}
            </p>
            <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
              Upload proof you've sent the refund to {selected.tenantName}
            </p>
          </div>
          <label
            className="flex items-center gap-3 cursor-pointer border-2 border-dashed rounded-xl p-4 mb-5 transition-all"
            style={{
              borderColor: refundFile ? "#8b5cf6" : "var(--border)",
              background: refundFile
                ? "rgba(139,92,246,0.04)"
                : "var(--bg-elevated)",
            }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-xl"
              style={{ background: "rgba(139,92,246,0.1)" }}
            >
              <Upload size={18} style={{ color: "#8b5cf6" }} />
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--text-secondary)]">
                {refundFile ? refundFile.name : "Click to upload refund proof"}
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">
                JPG, PNG or PDF
              </p>
            </div>
            <input
              type="file"
              className="hidden"
              accept="image/*,.pdf"
              onChange={(e) => setFile(e.target.files?.[0])}
            />
          </label>
          <button
            onClick={submitRefund}
            disabled={submitting || !refundFile}
            className="w-full py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60 flex items-center justify-center gap-2"
            style={{ background: "linear-gradient(135deg,#8b5cf6,#7c3aed)" }}
          >
            {submitting && (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            Submit Refund Proof
          </button>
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
