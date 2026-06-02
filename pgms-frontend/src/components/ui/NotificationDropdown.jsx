import { useEffect, useRef, useContext } from "react";
import { Bell, CheckCheck, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AuthContext from "../../auth/AuthContext";
import { NOTIFICATION_ICONS } from "../../constants";
import { formatDistanceToNow } from "../../utils/formatDate";

// ── Routes per role ───────────────────────────────────────────────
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
  PAYMENT_PROOF_SUBMITTED: null, // handled dynamically below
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
const NotificationDropdown = ({
  notifications,
  loading,
  unreadCount,
  onClose,
  onMarkAllRead,
  onMarkOneRead,
  onViewAll, // NEW: opens the drawer
}) => {
  const ref = useRef();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const role = user?.role ?? "TENANT";

  // ── Only show unread notifications in dropdown ────────────────
  const unreadNotifications = notifications.filter((n) => !n.read);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  const handleClick = (n) => {
    onMarkOneRead(n.id);
    const route = getRoute(n, role);
    if (route) {
      navigate(route);
      onClose();
    }
  };

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full mt-2 w-80 rounded-2xl overflow-hidden z-50 animate-scale-in"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3), 0 4px 16px rgba(0,0,0,0.2)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-2">
          <Bell size={15} style={{ color: "var(--role-color)" }} />
          <span className="text-sm font-bold text-[var(--text-primary)]">
            Notifications
          </span>
          {unreadCount > 0 && (
            <span
              className="badge text-[10px] font-bold px-2"
              style={{
                background: "var(--role-muted)",
                color: "var(--role-color)",
              }}
            >
              {unreadCount} new
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-70"
            style={{ color: "var(--role-color)" }}
          >
            <CheckCheck size={13} /> Mark all read
          </button>
        )}
      </div>

      {/* Notification list — unread only */}
      <div className="max-h-[400px] overflow-y-auto">
        {loading ? (
          <div className="p-3 space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex gap-3 p-2">
                <div className="skeleton w-9 h-9 rounded-xl shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="skeleton h-3 w-3/4 rounded" />
                  <div className="skeleton h-2.5 w-1/2 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : unreadNotifications.length === 0 ? (
          // ── All caught up empty state ───────────────────────────
          <div className="flex flex-col items-center py-10 text-center px-4">
            <div className="text-4xl mb-3">✅</div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              All caught up!
            </p>
            <p className="text-xs text-[var(--text-tertiary)] mt-1">
              No unread notifications
            </p>
          </div>
        ) : (
          // ── Unread notifications list ───────────────────────────
          unreadNotifications.map((n, i) => (
            <div
              key={n.id}
              onClick={() => handleClick(n)}
              className="flex gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-[var(--bg-elevated)]"
              style={{
                borderBottom:
                  i < unreadNotifications.length - 1
                    ? "1px solid var(--border)"
                    : "none",
                background: "var(--role-muted)",
              }}
            >
              {/* Emoji icon — always colored since all are unread */}
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                style={{ background: "var(--role-color)" }}
              >
                <span style={{ filter: "brightness(10)" }}>
                  {NOTIFICATION_ICONS[n.type] ?? "🔔"}
                </span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-sm leading-snug font-semibold text-[var(--text-primary)]">
                  {n.title}
                </p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5 line-clamp-1">
                  {n.message}
                </p>
                <p className="text-[10px] text-[var(--text-tertiary)] mt-1">
                  {formatDistanceToNow(n.createdAt)}
                </p>
              </div>

              {/* Unread dot — always shown since all are unread */}
              <div
                className="w-2 h-2 rounded-full shrink-0 mt-1.5 animate-pulse-soft"
                style={{ background: "var(--role-color)" }}
              />
            </div>
          ))
        )}
      </div>

      {/* Footer — "View all" opens drawer for full history */}
      <div
        className="px-4 py-2.5"
        style={{ borderTop: "1px solid var(--border)" }}
      >
        <button
          onClick={() => {
            onViewAll?.();
            onClose();
          }}
          className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold transition-opacity hover:opacity-70"
          style={{ color: "var(--role-color)" }}
        >
          View all notifications <ArrowRight size={12} />
        </button>
      </div>
    </div>
  );
};

export default NotificationDropdown;
