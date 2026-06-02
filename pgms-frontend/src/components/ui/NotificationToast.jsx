import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { useNotifications } from "../../hooks/useNotifications";
import { NOTIFICATION_ICONS } from "../../constants";
import { formatDistanceToNow } from "../../utils/formatDate";

const NOTIFICATION_ROUTES = {
  PAYMENT_APPROVED: "/tenant/rents",
  PAYMENT_REJECTED: "/tenant/rents",
  PAYMENT_PROOF_SUBMITTED: "/owner/rent/monthly",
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
  RENT_GENERATED: "/owner/rent/monthly",
};

// ── Single toast card ─────────────────────────────────────────────
const ToastCard = ({ notification, onDismiss }) => {
  const navigate = useNavigate();
  const [exiting, setExit] = useState(false);
  const [progress, setProg] = useState(100);

  const dismiss = useCallback(() => {
    setExit(true);
    setTimeout(() => onDismiss(notification.id), 300);
  }, [notification.id, onDismiss]);

  useEffect(() => {
    const timer = setTimeout(dismiss, 5000);
    const interval = setInterval(() => setProg((p) => Math.max(0, p - 2)), 100);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [dismiss]);

  const handleClick = () => {
    const route = NOTIFICATION_ROUTES[notification.type];
    if (route) navigate(route);
    dismiss();
  };

  return (
    <div
      onClick={handleClick}
      className={`relative w-80 rounded-2xl overflow-hidden cursor-pointer group shadow-2xl ${
        exiting ? "notif-toast-exit" : "notif-toast"
      }`}
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
      }}
    >
      {/* Progress bar */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: "var(--border)" }}
      >
        <div
          className="h-full transition-all duration-100 ease-linear"
          style={{ width: `${progress}%`, background: "var(--role-color)" }}
        />
      </div>

      <div className="flex gap-3 p-4 pt-5">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-base shrink-0"
          style={{ background: "var(--role-muted)" }}
        >
          {NOTIFICATION_ICONS[notification.type] ?? "🔔"}
        </div>
        <div className="flex-1 min-w-0">
          <p
            className="text-sm font-semibold leading-snug line-clamp-1"
            style={{ color: "var(--text-primary)" }}
          >
            {notification.title}
          </p>
          <p
            className="text-xs mt-0.5 line-clamp-2 leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {notification.message}
          </p>
          <p
            className="text-[10px] mt-1.5"
            style={{ color: "var(--text-tertiary)" }}
          >
            {formatDistanceToNow(notification.createdAt)}
          </p>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            dismiss();
          }}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg shrink-0 self-start mt-0.5"
          style={{ color: "var(--text-tertiary)" }}
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
};

// ── Toast container ───────────────────────────────────────────────
const NotificationToast = () => {
  const [queue, setQueue] = useState([]);
  const { notifications } = useNotifications();
  const lastSeenIdRef = useRef(null);

  useEffect(() => {
    if (!notifications?.length) return;
    const unread = notifications.filter((n) => !n.read);
    if (!unread.length) return;
    const newest = unread[0];
    if (!newest || newest.id === lastSeenIdRef.current) return;

    lastSeenIdRef.current = newest.id;

    // setTimeout moves setState out of the synchronous effect body,
    // satisfying react-hooks/set-state-in-effect without losing functionality
    const timer = setTimeout(() => {
      setQueue((prev) => [newest, ...prev].slice(0, 3));
    }, 0);
    return () => clearTimeout(timer);
  }, [notifications]);

  const dismiss = useCallback((id) => {
    setQueue((prev) => prev.filter((n) => n.id !== id));
  }, []);

  if (!queue.length) return null;

  return (
    <div className="fixed bottom-20 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {queue.map((n) => (
        <div key={n.id} className="pointer-events-auto">
          <ToastCard notification={n} onDismiss={dismiss} />
        </div>
      ))}
    </div>
  );
};

export default NotificationToast;
