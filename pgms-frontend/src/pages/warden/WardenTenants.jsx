import { useReducer, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Phone, Calendar, MapPin, Plus } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState";
import Modal from "../../components/ui/Modal";
import CreateTenant from "../../components/forms/CreateTenantForm";
import { SkeletonCard } from "../../components/ui/Skeleton";
import StatusBadge from "../../components/ui/StatusBadge";
import api from "../../api/axios";
import toast from "react-hot-toast";
import { getErrorMessage } from "../../utils/getErrorMessage";

const AVATAR_COLORS = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#3b82f6",
];
const avatarColor = (name) =>
  AVATAR_COLORS[(name?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length];

const init = {
  groups: null,
  loading: true,
  showCreate: false,
  confirmTenant: null,
  actionLoading: null,
};
const reducer = (s, a) => {
  switch (a.type) {
    case "LOADED":
      return { ...s, groups: a.payload, loading: false };
    case "LOADING":
      return { ...s, loading: true };
    case "OPEN_CREATE":
      return { ...s, showCreate: true };
    case "CLOSE_CREATE":
      return { ...s, showCreate: false };
    case "CONFIRM_EXIT":
      return { ...s, confirmTenant: a.payload };
    case "CANCEL_EXIT":
      return { ...s, confirmTenant: null };
    case "ACTION_START":
      return { ...s, actionLoading: a.payload };
    case "ACTION_DONE":
      return { ...s, actionLoading: null, confirmTenant: null };
    default:
      return s;
  }
};

const STATUS_CONFIG = {
  ACTIVE: {
    header: "Active",
    color: "#10b981",
    border: "rgba(16,185,129,0.2)",
    bg: "rgba(16,185,129,0.03)",
  },
  PENDING_ASSIGNMENT: {
    header: "Pending Bed",
    color: "#f59e0b",
    border: "rgba(245,158,11,0.3)",
    bg: "rgba(245,158,11,0.03)",
  },
  NOTICE_PERIOD: {
    header: "Notice Period",
    color: "#f97316",
    border: "rgba(249,115,22,0.3)",
    bg: "rgba(249,115,22,0.03)",
  },
  EXIT_PENDING_SETTLEMENT: {
    header: "Exit Pending",
    color: "#ef4444",
    border: "rgba(239,68,68,0.3)",
    bg: "rgba(239,68,68,0.03)",
  },
  EXIT_WITH_DUES: {
    header: "Exit With Dues",
    color: "#64748b",
    border: "rgba(100,116,139,0.2)",
    bg: "rgba(100,116,139,0.02)",
  },
};
const STATUSES = Object.keys(STATUS_CONFIG);

export default function WardenTenants() {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(reducer, init);
  const { groups, loading, showCreate, confirmTenant, actionLoading } = state;

  const fetchGroups = async () => {
    dispatch({ type: "LOADING" });
    try {
      const results = await Promise.all(
        STATUSES.map((s) =>
          api.get(`/warden/tenants?status=${s}`).then((r) => [s, r.data])
        )
      );
      dispatch({ type: "LOADED", payload: Object.fromEntries(results) });
    } catch (err) {
      toast.error(getErrorMessage(err));
      dispatch({ type: "LOADED", payload: {} });
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const finalizeExit = async () => {
    dispatch({ type: "ACTION_START", payload: confirmTenant.id });
    try {
      await api.put(`/warden/tenants/${confirmTenant.id}/finalize-exit`);
      toast.success("Exit finalized — settlement generated");
      dispatch({ type: "ACTION_DONE" });
      fetchGroups();
    } catch (err) {
      toast.error(getErrorMessage(err));
      dispatch({ type: "ACTION_DONE" });
    }
  };

  const totalTenants = groups
    ? Object.values(groups).reduce((s, g) => s + (g?.length ?? 0), 0)
    : 0;
  const allEmpty = groups && Object.values(groups).every((g) => !g?.length);

  return (
    <div className="space-y-5 stagger-children">
      {/* ── Hero ── */}
      <div
        className="relative rounded-2xl overflow-hidden animate-fade-in"
        style={{ height: 110 }}
      >
        <img
          src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80"
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.3)" }}
          alt=""
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg,rgba(16,185,129,0.65),rgba(5,150,105,0.45))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-5">
          <div>
            <p className="text-white/70 text-xs">Management</p>
            <h2 className="text-white font-bold text-2xl leading-none mt-0.5">
              Tenants
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-white/55 text-xs">Total</p>
              <p className="text-white font-bold text-2xl leading-none">
                {totalTenants}
              </p>
            </div>
            <button
              onClick={() => dispatch({ type: "OPEN_CREATE" })}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:scale-105 active:scale-95"
              style={{
                background: "rgba(255,255,255,0.2)",
                border: "1px solid rgba(255,255,255,0.3)",
                backdropFilter: "blur(8px)",
              }}
            >
              <Plus size={15} /> Add Tenant
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonCard key={i} lines={2} />
          ))}
        </div>
      ) : allEmpty ? (
        <EmptyState
          title="No tenants"
          message="Add your first tenant to get started"
        />
      ) : (
        <div className="space-y-6 animate-slide-up">
          {STATUSES.map((status) => {
            const group = groups?.[status] ?? [];
            if (!group.length) return null;
            const cfg = STATUS_CONFIG[status];
            const monthly = group.filter((t) => t.tenantType === "MONTHLY");
            const daily = group.filter((t) => t.tenantType === "DAILY");

            return (
              <div key={status}>
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ background: cfg.color }}
                  />
                  <h3
                    className="text-sm font-bold"
                    style={{ color: cfg.color }}
                  >
                    {cfg.header}
                    <span className="font-normal text-[var(--text-tertiary)] ml-1">
                      ({group.length})
                    </span>
                  </h3>
                </div>

                {[
                  { label: "Monthly", data: monthly, typeColor: "#3b82f6" },
                  { label: "Daily", data: daily, typeColor: "#8b5cf6" },
                ]
                  .filter((g) => g.data.length > 0)
                  .map((sub) => (
                    <div key={sub.label} className="mb-4">
                      <span
                        className="inline-flex items-center gap-1.5 text-[10px] font-bold mb-2 px-2.5 py-1 rounded-full"
                        style={{
                          background: `${sub.typeColor}15`,
                          color: sub.typeColor,
                        }}
                      >
                        {sub.label} ({sub.data.length})
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {sub.data.map((t) => (
                          <div
                            key={t.id}
                            className="rounded-2xl overflow-hidden transition-all hover:shadow-md"
                            style={{
                              background: cfg.bg,
                              border: `1px solid ${cfg.border}`,
                            }}
                          >
                            <div className="p-4">
                              <div className="flex items-start justify-between gap-2 mb-3">
                                <div className="flex items-center gap-3">
                                  <div
                                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold text-white shrink-0"
                                    style={{ background: avatarColor(t.name) }}
                                  >
                                    {t.name?.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <p className="font-bold text-sm text-[var(--text-primary)]">
                                      {t.name}
                                    </p>
                                    <span
                                      className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                                      style={{
                                        background: `${sub.typeColor}15`,
                                        color: sub.typeColor,
                                      }}
                                    >
                                      {sub.label}
                                    </span>
                                  </div>
                                </div>
                                <StatusBadge status={t.status} size="xs" />
                              </div>

                              <div className="space-y-1 text-xs text-[var(--text-tertiary)]">
                                <div className="flex items-center gap-1.5">
                                  <Phone size={10} /> {t.phone}
                                </div>
                                {t.joinDate && (
                                  <div className="flex items-center gap-1.5">
                                    <Calendar size={10} /> Joined {t.joinDate}
                                  </div>
                                )}
                                {(t.roomNumber || t.bedNumber) && (
                                  <div className="flex items-center gap-1.5">
                                    <MapPin size={10} /> Room{" "}
                                    {t.roomNumber ?? "—"} · Bed{" "}
                                    {t.bedNumber ?? "—"}
                                  </div>
                                )}
                              </div>

                              <div className="mt-3">
                                {status === "PENDING_ASSIGNMENT" && (
                                  <button
                                    onClick={() =>
                                      navigate(
                                        `/warden/rooms?tenantId=${t.id}&tenantType=${t.tenantType}`
                                      )
                                    }
                                    className="w-full py-2.5 rounded-xl text-xs font-bold text-white transition-all active:scale-[0.98]"
                                    style={{
                                      background:
                                        "linear-gradient(135deg,#f59e0b,#d97706)",
                                    }}
                                  >
                                    Assign Bed →
                                  </button>
                                )}
                                {status === "NOTICE_PERIOD" && (
                                  <button
                                    onClick={() =>
                                      dispatch({
                                        type: "CONFIRM_EXIT",
                                        payload: t,
                                      })
                                    }
                                    className="w-full py-2.5 rounded-xl text-xs font-bold text-white transition-all active:scale-[0.98]"
                                    style={{
                                      background:
                                        "linear-gradient(135deg,#ef4444,#dc2626)",
                                    }}
                                  >
                                    Finalize Exit
                                  </button>
                                )}
                                {status === "EXIT_PENDING_SETTLEMENT" && (
                                  <div
                                    className="py-2 rounded-xl text-center text-xs text-[var(--text-tertiary)]"
                                    style={{ background: "var(--bg-elevated)" }}
                                  >
                                    Awaiting tenant payment
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            );
          })}
        </div>
      )}

      {showCreate && (
        <Modal
          title="Create Tenant Account"
          onClose={() => dispatch({ type: "CLOSE_CREATE" })}
        >
          <CreateTenant
            onSuccess={(tenantId, tenantType) => {
              dispatch({ type: "CLOSE_CREATE" });
              fetchGroups();
              navigate(
                `/warden/rooms?tenantId=${tenantId}&tenantType=${tenantType}`
              );
            }}
          />
        </Modal>
      )}

      {confirmTenant && (
        <Modal
          title="Confirm Exit Finalization"
          onClose={() => dispatch({ type: "CANCEL_EXIT" })}
        >
          <p className="text-sm text-[var(--text-secondary)] mb-4">
            Finalize exit for{" "}
            <strong className="text-[var(--text-primary)]">
              {confirmTenant.name}
            </strong>
            ?
          </p>
          <div
            className="rounded-xl p-3 mb-5 text-xs text-amber-500"
            style={{
              background: "rgba(245,158,11,0.08)",
              border: "1px solid rgba(245,158,11,0.2)",
            }}
          >
            This will generate the final settlement, release the bed, and move
            tenant to exit-with-dues status.
          </div>
          <div className="flex gap-2">
            <button
              onClick={finalizeExit}
              disabled={!!actionLoading}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60 flex items-center justify-center gap-2"
              style={{ background: "linear-gradient(135deg,#ef4444,#dc2626)" }}
            >
              {actionLoading && (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              Confirm
            </button>
            <button
              onClick={() => dispatch({ type: "CANCEL_EXIT" })}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold text-[var(--text-secondary)]"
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
