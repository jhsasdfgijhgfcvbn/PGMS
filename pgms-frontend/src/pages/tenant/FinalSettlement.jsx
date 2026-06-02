import { useState, useContext } from "react";
import AuthContext from "../../auth/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  Upload,
  Eye,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { useApi } from "../../hooks/useApi";
import StatusBadge from "../../components/ui/StatusBadge";
import ImageLightbox from "../../components/ui/ImageLightBox";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { formatINR } from "../../utils/formatCurrency";
import { STATIC_BASE } from "../../constants";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

// Breakdown row
const BRow = ({ label, value, highlight, negative, color }) => (
  <div
    className={`flex items-center justify-between py-3 ${
      highlight ? "mt-1" : ""
    }`}
    style={{ borderTop: highlight ? "1px solid var(--border)" : "none" }}
  >
    <span
      className={`text-sm ${
        highlight
          ? "font-bold text-[var(--text-primary)]"
          : "text-[var(--text-tertiary)]"
      }`}
    >
      {label}
    </span>
    <span
      className={`text-sm font-semibold ${
        highlight ? "text-base font-bold" : ""
      }`}
      style={{
        color:
          color ??
          (negative
            ? "#10b981"
            : highlight
            ? "var(--text-primary)"
            : "var(--text-secondary)"),
      }}
    >
      {value}
    </span>
  </div>
);

export default function FinalSettlement() {
  const { user } = useContext(AuthContext);
  const isDaily = user?.tenantType === "DAILY";
  const navigate = useNavigate();
  const [uploading, setUpl] = useState(false);
  const [lightbox, setLbox] = useState(null);

  const { data: s, loading, refetch } = useApi("/tenant/final-settlement");

  const upload = async (file) => {
    if (!file || !s?.rentId) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      setUpl(true);
      await api.post(`/tenant/rents/${s.rentId}/payment-proof`, fd);
      toast.success("Payment proof uploaded ✅");
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpl(false);
    }
  };

  if (loading)
    return (
      <div className="space-y-4">
        <div className="skeleton rounded-2xl" style={{ height: 140 }} />
        <SkeletonCard lines={5} />
      </div>
    );

  if (!s)
    return (
      <div className="space-y-4">
        <div
          className="relative rounded-2xl overflow-hidden"
          style={{ height: 160 }}
        >
          <img
            src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80"
            className="w-full h-full object-cover"
            style={{ filter: "brightness(0.3)" }}
            alt=""
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg,rgba(99,102,241,0.6),rgba(79,70,229,0.5))",
            }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <p className="text-3xl mb-2">📄</p>
            <p className="text-white font-bold text-lg">No settlement yet</p>
            <p className="text-white/60 text-sm mt-1">
              Will appear once your exit is finalized
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate("/tenant/exit")}
          className="w-full py-3.5 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2"
          style={{
            background: "var(--role-color)",
            boxShadow: "0 4px 20px var(--role-glow)",
          }}
        >
          View Exit Status <ArrowRight size={15} />
        </button>
      </div>
    );

  const canUpload =
    s.settlementStatus === "PENDING" || s.settlementStatus === "REJECTED";
  const isRefund = s.totalAmount < 0;

  return (
    <div className="space-y-4 stagger-children">
      {/* ── Hero amount banner with background ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 160 }}
      >
        <img
          src={
            isRefund
              ? "https://images.unsplash.com/photo-1565514020179-026b92b84bb6?w=800&q=80"
              : "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80"
          }
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.3)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background: isRefund
              ? "linear-gradient(135deg,rgba(139,92,246,0.7),rgba(109,40,217,0.6))"
              : "linear-gradient(135deg,rgba(99,102,241,0.7),rgba(79,70,229,0.6))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-6">
          <div>
            <p className="text-white/70 text-xs font-medium uppercase tracking-wider">
              {isRefund ? "Refund Due" : "Amount Due"}
            </p>
            <p className="text-white font-bold text-4xl mt-1">
              ₹{formatINR(Math.abs(s.totalAmount))}
            </p>
            <p className="text-white/60 text-xs mt-1.5">{s.billingMonth}</p>
          </div>
          <div className="text-right">
            <p className="text-white/60 text-xs mb-1.5">Status</p>
            <StatusBadge status={s.settlementStatus} size="sm" />
          </div>
        </div>
      </div>

      {/* ── Rejected warning ── */}
      {s.settlementStatus === "REJECTED" && (
        <div
          className="flex items-start gap-3 px-4 py-3.5 rounded-2xl animate-fade-in"
          style={{
            background: "rgba(239,68,68,0.06)",
            border: "1px solid rgba(239,68,68,0.2)",
          }}
        >
          <AlertTriangle size={16} className="text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-red-400">Proof Rejected</p>
            <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
              Your payment proof was rejected by the owner. Please re-upload.
            </p>
          </div>
        </div>
      )}

      {/* ── Bill breakdown ── */}
      <div className="card p-5 animate-slide-up">
        <p className="text-xs font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-1">
          Bill Breakdown
        </p>
        <div>
          <BRow label="Base Rent" value={`₹${formatINR(s.baseRent)}`} />
          {s.foodCharges > 0 && (
            <BRow label="Food Charges" value={`₹${formatINR(s.foodCharges)}`} />
          )}
          {s.foodDeduction > 0 && (
            <BRow
              label="Food Deduction"
              value={`-₹${formatINR(s.foodDeduction)}`}
              negative
              color="#10b981"
            />
          )}
          {s.utilityCharges > 0 && (
            <BRow label="Utility" value={`₹${formatINR(s.utilityCharges)}`} />
          )}
          {(s.pendingDuesAbsorbed ?? 0) > 0 && (
            <BRow
              label="Previous Dues"
              value={`+₹${formatINR(s.pendingDuesAbsorbed)}`}
            />
          )}
          <BRow
            label={isRefund ? "Refund to You" : "Total Due"}
            value={`₹${formatINR(Math.abs(s.totalAmount))}`}
            highlight
            color={isRefund ? "#8b5cf6" : "var(--text-primary)"}
          />
        </div>
      </div>

      {/* ── Utilities — not shown for daily tenants (included in daily rate) ── */}
      {!isDaily && s.utilities?.length > 0 && (
        <div className="card p-5 animate-slide-up">
          <p className="text-xs font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-3">
            Utilities · {s.utilityMonth}
          </p>
          <div className="space-y-2">
            {s.utilities.map((u) => (
              <div
                key={u.utilityType}
                className="flex items-center justify-between px-4 py-3 rounded-xl"
                style={{ background: "var(--bg-elevated)" }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">
                    {u.utilityType === "ELECTRICITY"
                      ? "⚡"
                      : u.utilityType === "WATER"
                      ? "💧"
                      : "🔥"}
                  </span>
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {u.utilityType}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[var(--text-tertiary)]">
                    {u.unitsConsumed} units × ₹{u.pricePerUnit}
                  </p>
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    ₹{formatINR(u.unitsConsumed * u.pricePerUnit)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Submitted proof preview (waiting review) ── */}
      {s.paymentProofPath && s.settlementStatus === "PAYMENT_SUBMITTED" && (
        <div className="card overflow-hidden animate-slide-up">
          <div
            className="relative cursor-zoom-in group"
            onClick={() =>
              setLbox({
                src: `${STATIC_BASE}${s.paymentProofPath}`,
                title: "Payment Proof",
              })
            }
          >
            <img
              src={`${STATIC_BASE}${s.paymentProofPath}`}
              className="w-full max-h-44 object-cover transition-opacity group-hover:opacity-90"
              alt="proof"
            />
            <div
              className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: "rgba(0,0,0,0.4)" }}
            >
              <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white bg-white/20 backdrop-blur-sm">
                <Eye size={14} /> View Full Size
              </div>
            </div>
          </div>
          <div
            className="px-4 py-3 flex items-center gap-2"
            style={{
              background: "rgba(245,158,11,0.05)",
              borderTop: "1px solid rgba(245,158,11,0.15)",
            }}
          >
            <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse-soft" />
            <p className="text-xs font-semibold text-amber-500">
              Proof submitted · Awaiting owner review
            </p>
          </div>
        </div>
      )}

      {/* ── Refund proof received ── */}
      {s.refundProofUrl && (
        <div className="card overflow-hidden animate-slide-up">
          <div
            className="px-4 py-3 flex items-center gap-2"
            style={{
              background: "rgba(16,185,129,0.06)",
              borderBottom: "1px solid rgba(16,185,129,0.15)",
            }}
          >
            <CheckCircle2 size={14} className="text-emerald-500" />
            <p className="text-xs font-bold text-emerald-500">
              Refund proof received
            </p>
            {s.refundProcessedAt && (
              <p className="text-xs text-[var(--text-tertiary)] ml-auto">
                {s.refundProcessedAt}
              </p>
            )}
          </div>
          <div
            className="relative cursor-zoom-in group"
            onClick={() =>
              setLbox({
                src: `${STATIC_BASE}${s.refundProofUrl}`,
                title: "Refund Proof",
              })
            }
          >
            <img
              src={`${STATIC_BASE}${s.refundProofUrl}`}
              className="w-full max-h-44 object-cover transition-opacity group-hover:opacity-90"
              alt="refund proof"
            />
            <div
              className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: "rgba(0,0,0,0.4)" }}
            >
              <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white bg-white/20 backdrop-blur-sm">
                <Eye size={14} /> View Full Size
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Upload CTA ── */}
      {canUpload && !isRefund && (
        <div className="animate-slide-up">
          <label
            className="flex items-center gap-4 cursor-pointer w-full rounded-2xl px-5 py-4 transition-all active:scale-[0.98]"
            style={{
              background:
                s.settlementStatus === "REJECTED"
                  ? "linear-gradient(135deg,rgba(239,68,68,0.85),rgba(185,28,28,0.8))"
                  : "linear-gradient(135deg,var(--role-color),var(--role-color)cc)",
              boxShadow:
                s.settlementStatus === "REJECTED"
                  ? "0 4px 20px rgba(239,68,68,0.3)"
                  : "0 4px 20px var(--role-glow)",
            }}
          >
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              {uploading ? (
                <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <Upload size={18} className="text-white" />
              )}
            </div>
            <div>
              <p className="text-white font-bold text-sm">
                {uploading
                  ? "Uploading..."
                  : s.settlementStatus === "REJECTED"
                  ? "Re-upload Payment Proof"
                  : "Upload Payment Proof"}
              </p>
              <p className="text-white/60 text-xs mt-0.5">
                JPG, PNG or PDF · Max 2MB
              </p>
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
      )}

      {/* ── Confirmed / Completed ── */}
      {(s.settlementStatus === "PAID" ||
        s.settlementStatus === "REFUND_COMPLETED") &&
        !s.refundProofUrl && (
          <div
            className="flex items-center justify-center gap-3 py-4 rounded-2xl animate-slide-up"
            style={{
              background: "rgba(16,185,129,0.06)",
              border: "1px solid rgba(16,185,129,0.2)",
            }}
          >
            <CheckCircle2 size={20} className="text-emerald-500" />
            <p className="text-sm font-bold text-emerald-500">
              {isRefund ? "Refund Processed" : "Payment Confirmed"}
            </p>
          </div>
        )}

      {/* ── Lightbox ── */}
      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          title={lightbox.title}
          onClose={() => setLbox(null)}
        />
      )}
    </div>
  );
}
