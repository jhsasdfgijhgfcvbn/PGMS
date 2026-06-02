import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  Undo2,
  FileText,
  AlertTriangle,
  Calendar,
} from "lucide-react";
import { useApi } from "../../hooks/useApi";
import StatusBadge from "../../components/ui/StatusBadge";
import Modal from "../../components/ui/Modal";
import { SkeletonCard } from "../../components/ui/Skeleton";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const today = () => new Date().toISOString().split("T")[0];
const maxDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 60);
  return d.toISOString().split("T")[0];
};

const EXIT_STEPS = [
  { key: "ACTIVE", icon: "🏠", label: "Active", short: "Living" },
  { key: "NOTICE_PERIOD", icon: "📋", label: "Notice", short: "Notice" },
  {
    key: "EXIT_PENDING_SETTLEMENT",
    icon: "🧮",
    label: "Settlement",
    short: "Billing",
  },
  { key: "EXIT_WITH_DUES", icon: "💳", label: "Payment", short: "Pay" },
  { key: "EXITED", icon: "✅", label: "Complete", short: "Done" },
];
const STATUS_ORDER = EXIT_STEPS.map((s) => s.key);

export default function TenantExit() {
  const navigate = useNavigate();
  const [exitDate, setExitDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [revokeModal, setRevokeModal] = useState(false);
  const [revokeReason, setRevReason] = useState("");

  const { data, loading: pageLoading, refetch } = useApi("/tenant/dashboard");

  const submitExit = useCallback(async () => {
    if (!exitDate) return toast.error("Select an exit date");
    try {
      setLoading(true);
      await api.post("/tenant/exit-notice", null, { params: { exitDate } });
      toast.success("Exit notice submitted ✅");
      setExitDate("");
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [exitDate, refetch]);

  const revokeExit = useCallback(async () => {
    if (!revokeReason.trim()) return toast.error("Reason required");
    try {
      setLoading(true);
      await api.post("/tenant/revoke-exit", null, {
        params: { reason: revokeReason },
      });
      toast.success("Exit notice revoked");
      setRevokeModal(false);
      setRevReason("");
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [revokeReason, refetch]);

  if (pageLoading || !data)
    return (
      <div className="space-y-5">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          Exit Management
        </h2>
        <SkeletonCard lines={4} />
      </div>
    );

  const status = data.tenantStatus;
  const currentIdx = STATUS_ORDER.indexOf(status);
  const progress =
    currentIdx >= 0 ? (currentIdx / (STATUS_ORDER.length - 1)) * 100 : 0;

  return (
    <div className="space-y-5 stagger-children">
      {/* Header */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">
          Exit Management
        </h2>
        <p className="text-sm text-[var(--text-tertiary)] mt-0.5">
          Your exit journey
        </p>
      </div>

      {/* ── Horizontal progress tracker ── */}
      <div className="card p-5 animate-fade-in">
        {/* Step icons */}
        <div className="relative">
          {/* Background track */}
          <div
            className="absolute top-6 left-6 right-6 h-1 rounded-full"
            style={{ background: "var(--border)" }}
          />
          {/* Progress fill */}
          <div
            className="absolute top-6 left-6 h-1 rounded-full transition-all duration-1000"
            style={{
              background: "var(--role-color)",
              width: `calc(${progress}% - 12px)`,
            }}
          />

          {/* Steps */}
          <div className="relative flex justify-between">
            {EXIT_STEPS.map((step, i) => {
              const done = i < currentIdx;
              const current = i === currentIdx;
              const future = i > currentIdx;
              return (
                <div
                  key={step.key}
                  className="flex flex-col items-center gap-2"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl z-10 transition-all ${
                      current ? "shadow-lg scale-110" : ""
                    }`}
                    style={{
                      background: done
                        ? "var(--role-color)"
                        : current
                        ? "var(--bg-card)"
                        : "var(--bg-elevated)",
                      border: done
                        ? "none"
                        : current
                        ? `2px solid var(--role-color)`
                        : "2px solid var(--border)",
                      boxShadow: current ? "0 0 20px var(--role-glow)" : "none",
                      filter: future ? "grayscale(1) opacity(0.4)" : "none",
                    }}
                  >
                    {done ? "✓" : step.icon}
                  </div>
                  <p
                    className={`text-[10px] font-bold text-center leading-tight ${
                      current
                        ? "text-[var(--role-color)]"
                        : done
                        ? "text-[var(--text-secondary)]"
                        : "text-[var(--text-tertiary)]"
                    }`}
                  >
                    {step.short}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Current status label */}
        <div className="mt-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-[var(--text-tertiary)]">
              Current Status
            </p>
            <StatusBadge status={status} size="md" />
          </div>
          {status === "NOTICE_PERIOD" && data.exitDate && (
            <div className="text-right">
              <p className="text-xs text-[var(--text-tertiary)]">Exit Date</p>
              <p className="text-sm font-bold text-amber-500">
                {data.exitDate}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Action cards based on status ── */}

      {/* ACTIVE — submit exit notice */}
      {status === "ACTIVE" && (
        <div className="card overflow-hidden animate-slide-up">
          {/* Hero image */}
          <div className="relative h-28">
            <img
              src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80"
              className="w-full h-full object-cover"
              style={{ filter: "brightness(0.35)" }}
              alt=""
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(135deg,rgba(239,68,68,0.6),rgba(185,28,28,0.5))",
              }}
            />
            <div className="absolute inset-0 flex items-center px-5 gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <LogOut size={18} className="text-white" />
              </div>
              <div>
                <p className="text-white font-bold">Planning to move out?</p>
                <p className="text-white/70 text-xs">
                  Submit a notice 30+ days before exit
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-1.5">
                Your Exit Date
              </label>
              <div className="relative">
                <Calendar
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]"
                />
                <input
                  type="date"
                  value={exitDate}
                  min={today()}
                  max={maxDate()}
                  onChange={(e) => setExitDate(e.target.value)}
                  className="w-full rounded-xl pl-10 pr-4 py-3 text-sm"
                  style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>
            </div>

            {exitDate && (
              <div
                className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-red-400 animate-fade-in"
                style={{
                  background: "rgba(239,68,68,0.06)",
                  border: "1px solid rgba(239,68,68,0.2)",
                }}
              >
                📅 Planning to exit on{" "}
                <strong className="text-white ml-1">{exitDate}</strong>
              </div>
            )}

            <button
              onClick={submitExit}
              disabled={loading || !exitDate}
              className="w-full py-3.5 rounded-2xl text-sm font-bold text-white disabled:opacity-60 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, #ef4444, #dc2626)",
                boxShadow: "0 4px 20px rgba(239,68,68,0.3)",
              }}
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              Submit Exit Notice
            </button>
          </div>
        </div>
      )}

      {/* NOTICE PERIOD — revoke option */}
      {status === "NOTICE_PERIOD" && (
        <div className="card overflow-hidden animate-slide-up">
          <div className="relative h-24">
            <img
              src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80"
              className="w-full h-full object-cover"
              style={{ filter: "brightness(0.3)" }}
              alt=""
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(135deg,rgba(245,158,11,0.7),rgba(180,83,9,0.6))",
              }}
            />
            <div className="absolute inset-0 flex items-center px-5 gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <Undo2 size={18} className="text-white" />
              </div>
              <div>
                <p className="text-white font-bold">Notice period active</p>
                <p className="text-white/70 text-xs">
                  Changed your mind? You can revoke
                </p>
              </div>
            </div>
          </div>
          <div className="p-5">
            <button
              onClick={() => setRevokeModal(true)}
              className="w-full py-3.5 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, #f59e0b, #d97706)",
                boxShadow: "0 4px 20px rgba(245,158,11,0.3)",
              }}
            >
              <Undo2 size={15} /> Revoke Exit Notice
            </button>
          </div>
        </div>
      )}

      {/* EXIT_PENDING_SETTLEMENT */}
      {status === "EXIT_PENDING_SETTLEMENT" && (
        <div className="card overflow-hidden animate-slide-up">
          <div className="relative h-24">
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
                  "linear-gradient(135deg,rgba(59,130,246,0.7),rgba(29,78,216,0.6))",
              }}
            />
            <div className="absolute inset-0 flex items-center px-5 gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <FileText size={18} className="text-white" />
              </div>
              <div>
                <p className="text-white font-bold">Settlement in progress</p>
                <p className="text-white/70 text-xs">
                  Your bill is being calculated
                </p>
              </div>
            </div>
          </div>
          <div className="p-5">
            <button
              onClick={() => navigate("/tenant/final-settlement")}
              className="w-full py-3.5 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, #3b82f6, #2563eb)",
                boxShadow: "0 4px 20px rgba(59,130,246,0.3)",
              }}
            >
              <FileText size={15} /> View Final Settlement →
            </button>
          </div>
        </div>
      )}

      {/* EXIT_WITH_DUES */}
      {status === "EXIT_WITH_DUES" && (
        <div className="card overflow-hidden animate-slide-up">
          <div className="relative h-24">
            <img
              src="https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&q=80"
              className="w-full h-full object-cover"
              style={{ filter: "brightness(0.3)" }}
              alt=""
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(135deg,rgba(239,68,68,0.7),rgba(185,28,28,0.6))",
              }}
            />
            <div className="absolute inset-0 flex items-center px-5 gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <AlertTriangle size={18} className="text-white" />
              </div>
              <div>
                <p className="text-white font-bold">Payment required</p>
                <p className="text-white/70 text-xs">
                  Upload proof to complete exit
                </p>
              </div>
            </div>
          </div>
          <div className="p-5">
            <button
              onClick={() => navigate("/tenant/final-settlement")}
              className="w-full py-3.5 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, #ef4444, #dc2626)",
                boxShadow: "0 4px 20px rgba(239,68,68,0.3)",
              }}
            >
              Pay Now →
            </button>
          </div>
        </div>
      )}

      {/* EXITED — celebration */}
      {status === "EXITED" && (
        <div
          className="card p-8 text-center animate-slide-up"
          style={{
            background: "rgba(16,185,129,0.04)",
            borderColor: "rgba(16,185,129,0.2)",
          }}
        >
          <div className="text-5xl mb-3">🎉</div>
          <p className="text-lg font-bold text-emerald-500">Exit Complete!</p>
          <p className="text-sm text-[var(--text-tertiary)] mt-2">
            Your exit has been fully processed. Thank you for your stay!
          </p>
        </div>
      )}

      {/* Timeline */}
      {(data.noticeGivenDate || data.lastRevokeDate) && (
        <div className="card p-5 animate-slide-up">
          <p className="text-xs font-bold text-[var(--text-tertiary)] uppercase tracking-widest mb-4">
            Timeline
          </p>
          <div className="space-y-3">
            {data.noticeGivenDate && (
              <div className="flex gap-3 items-start">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0 mt-0.5"
                  style={{ background: "rgba(239,68,68,0.1)" }}
                >
                  🚪
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Exit notice submitted
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)]">
                    {data.noticeGivenDate}
                  </p>
                </div>
              </div>
            )}
            {data.lastRevokeDate && (
              <div className="flex gap-3 items-start">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0 mt-0.5"
                  style={{ background: "rgba(245,158,11,0.1)" }}
                >
                  ↩️
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Exit revoked
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)]">
                    {data.lastRevokeDate}
                  </p>
                  {data.lastRevokeReason && (
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {data.lastRevokeReason}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Revoke modal */}
      {revokeModal && (
        <Modal title="Revoke Exit Notice" onClose={() => setRevokeModal(false)}>
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            Tell us why you're cancelling your exit notice.
          </p>
          <textarea
            value={revokeReason}
            onChange={(e) => setRevReason(e.target.value)}
            placeholder="Enter your reason..."
            rows={3}
            className="w-full rounded-xl px-4 py-2.5 text-sm resize-none placeholder-[var(--text-tertiary)] mb-4"
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border)",
              color: "var(--text-primary)",
            }}
          />
          <div className="flex gap-2">
            <button
              onClick={revokeExit}
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600"
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              Confirm Revoke
            </button>
            <button
              onClick={() => setRevokeModal(false)}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-[var(--text-secondary)]"
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
              }}
            >
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
