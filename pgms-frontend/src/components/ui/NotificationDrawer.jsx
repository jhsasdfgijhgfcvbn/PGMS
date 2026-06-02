import { useEffect, useRef, useContext } from "react";
import { X, Bell, CheckCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../../auth/AuthContext";
import { NOTIFICATION_ICONS } from "../../constants";
import { formatDistanceToNow } from "../../utils/formatDate";

// ── Same route maps as NotificationDropdown ───────────────────────
const TENANT_ROUTES = {
  PAYMENT_APPROVED: "/tenant/rents",
  PAYMENT_REJECTED: "/tenant/rents",
  REFUND_PROCESSED: "/tenant/final-settlement",
  FINAL_SETTLEMENT_APPROVED: "/tenant/final-settlement",
  FINAL_SETTLEMENT_REJECTED: "/tenant/final-settlement",
  ABSENCE_APPROVED: "/tenant/absence",
  ABSENCE_REJECTED: "/tenant/absence",
  COMPLAINT_UPDATED: "/tenant/complaints",
  BED_CHANGE_APPROVED: "/tenant/bed-change",
  BED_CHANGE_REJECTED: "/tenant/bed-change",
  BED_CHANGE_EXECUTED: "/tenant/bed-change",
  EXIT_NOTICE_ACCEPTED: "/tenant/exit",
  EXIT_MOVED_TO_SETTLEMENT: "/tenant/final-settlement",
  EXIT_FINALIZED: "/tenant/final-settlement",
  RENT_GENERATED: "/tenant/rents",
};

const OWNER_ROUTES = {
  PAYMENT_PROOF_SUBMITTED: null,
  RENT_GENERATED: "/owner/rent/monthly",
  REFUND_PROCESSED: "/owner/rent/final",
  FINAL_SETTLEMENT_APPROVED: "/owner/rent/final",
  FINAL_SETTLEMENT_REJECTED: "/owner/rent/final",
};

const WARDEN_ROUTES = {
  COMPLAINT_UPDATED: "/warden/complaints",
  ABSENCE_APPROVED: "/warden/absences",
  BED_CHANGE_APPROVED: "/warden/bed-change",
  BED_CHANGE_REJECTED: "/warden/bed-change",
  BED_CHANGE_EXECUTED: "/warden/bed-change",
  BED_RESERVATION_CANCELLED: "/warden/bed-change",
  EXIT_NOTICE_ACCEPTED: "/warden/tenants",
  EXIT_REVOKED: "/warden/tenants",
  EXIT_FINALIZED: "/warden/tenants",
  PAYMENT_PROOF_SUBMITTED: "/warden/tenants",
  RENT_GENERATED: "/warden",
};

const getRoute = (n, role) => {
  if (role === "TENANT") return TENANT_ROUTES[n.type] ?? null;
  if (role === "OWNER") {
    if (n.type === "PAYMENT_PROOF_SUBMITTED") {
      return n.relatedEntityType === "FINAL_SETTLEMENT"
        ? "/owner/rent/final"
        : "/owner/rent/monthly";
    }
    return OWNER_ROUTES[n.type] ?? null;
  }
  if (role === "WARDEN") return WARDEN_ROUTES[n.type] ?? "/warden";
  return null;
};

// ── Component ─────────────────────────────────────────────────────
const NotificationDrawer = ({
  notifications,
  loading,
  onClose,
  onMarkRead,
  unreadCount,
}) => {
  const ref = useRef();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const role = user?.role ?? "TENANT";

  // Outside click closes drawer
  useEffect(() => {
    const handle = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [onClose]);

  // ── Click: mark read + navigate if route exists ───────────────
  const handleClick = (n) => {
    if (!n.read) onMarkRead(n.id);
    const route = getRoute(n, role);
    if (route) {
      navigate(route);
      onClose();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 animate-fade-in"
        style={{ background: "rgba(0,0,0,0.3)", backdropFilter: "blur(2px)" }}
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div
        ref={ref}
        className="fixed right-0 top-0 h-full w-full max-w-sm z-50 flex flex-col side-drawer"
        style={{
          background: "var(--bg-card)",
          borderLeft: "1px solid var(--border)",
          boxShadow: "var(--shadow-lift)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 shrink-0"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-2">
            <Bell size={17} className="text-[var(--role-color)]" />
            <h3 className="font-bold text-sm text-[var(--text-primary)]">
              Notifications
            </h3>
            {unreadCount > 0 && (
              <span className="badge text-[10px] font-bold bg-[var(--role-muted)] text-[var(--role-color)]">
                {unreadCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={() => onMarkRead("all")}
                className="flex items-center gap-1 text-xs text-[var(--role-color)] hover:opacity-70 font-medium transition-opacity"
              >
                <CheckCheck size={13} /> Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-elevated)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Body — full history, all notifications */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-3 space-y-1">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex gap-3 p-3">
                  <div className="skeleton w-9 h-9 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="skeleton h-3 w-3/4 rounded" />
                    <div className="skeleton h-2.5 w-1/2 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center px-6">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 text-3xl"
                style={{ background: "var(--bg-elevated)" }}
              >
                🔔
              </div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No notifications yet
              </p>
              <p className="text-xs text-[var(--text-tertiary)] mt-1">
                You're all caught up
              </p>
            </div>
          ) : (
            <div>
              {notifications.map((n, i) => {
                const route = getRoute(n, role);
                const isClickable = !!route;

                return (
                  <div
                    key={n.id}
                    onClick={() => handleClick(n)}
                    className={`flex gap-3 px-4 py-3.5 transition-colors ${
                      isClickable
                        ? "cursor-pointer hover:bg-[var(--bg-elevated)]"
                        : "cursor-default"
                    } ${!n.read ? "bg-[var(--role-muted)]" : ""}`}
                    style={{
                      borderBottom:
                        i < notifications.length - 1
                          ? "1px solid var(--border)"
                          : "none",
                    }}
                  >
                    {/* Icon */}
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0"
                      style={{
                        background: !n.read
                          ? "var(--role-color)"
                          : "var(--bg-elevated)",
                      }}
                    >
                      <span
                        style={{ filter: !n.read ? "brightness(10)" : "none" }}
                      >
                        {NOTIFICATION_ICONS[n.type] ?? "🔔"}
                      </span>
                    </div>

                    {/* Content — full message, no clamp */}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm leading-snug ${
                          !n.read
                            ? "font-semibold text-[var(--text-primary)]"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        {n.title}
                      </p>
                      {/* Full message — no line-clamp in drawer */}
                      <p className="text-xs text-[var(--text-tertiary)] mt-0.5 leading-relaxed">
                        {n.message}
                      </p>
                      <p className="text-[11px] text-[var(--text-tertiary)] mt-1">
                        {formatDistanceToNow(n.createdAt)}
                      </p>
                    </div>

                    {/* Unread dot */}
                    {!n.read && (
                      <div
                        className="w-2 h-2 rounded-full shrink-0 mt-2 animate-pulse-soft"
                        style={{ background: "var(--role-color)" }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationDrawer;
