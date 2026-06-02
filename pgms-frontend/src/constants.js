// API calls go to /api/**  (Spring Boot controllers)
export const API_BASE =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api";

// Static files (images) are served from root — NO /api prefix
// /profiles/**  → profile photos
// /payments/**  → payment proofs
// /refunds/**   → refund proofs
export const STATIC_BASE =
  import.meta.env.VITE_STATIC_BASE_URL ?? "http://localhost:8080";

export const STATUS_CONFIG = {
  ACTIVE: { label: "Active", bg: "bg-emerald-500/10 text-emerald-500" },
  PENDING_ASSIGNMENT: {
    label: "Pending Bed",
    bg: "bg-amber-500/10 text-amber-500",
  },
  NOTICE_PERIOD: {
    label: "Notice Period",
    bg: "bg-orange-500/10 text-orange-500",
  },
  EXIT_PENDING_SETTLEMENT: {
    label: "Exit Pending",
    bg: "bg-red-500/10 text-red-500",
  },
  EXIT_WITH_DUES: { label: "Exit – Dues", bg: "bg-rose-500/10 text-rose-500" },
  EXITED: { label: "Exited", bg: "bg-slate-500/10 text-slate-400" },
  INACTIVE: { label: "Inactive", bg: "bg-slate-500/10 text-slate-400" },
  PENDING: { label: "Pending", bg: "bg-red-500/10 text-red-500" },
  PAYMENT_SUBMITTED: {
    label: "Submitted",
    bg: "bg-amber-500/10 text-amber-500",
  },
  PAID: { label: "Paid", bg: "bg-emerald-500/10 text-emerald-500" },
  REJECTED: { label: "Rejected", bg: "bg-red-600/10 text-red-600" },
  REFUND_PENDING: {
    label: "Refund Pending",
    bg: "bg-violet-500/10 text-violet-500",
  },
  REFUND_COMPLETED: {
    label: "Refund Done",
    bg: "bg-emerald-500/10 text-emerald-500",
  },
  COMPLETED: { label: "Completed", bg: "bg-emerald-500/10 text-emerald-500" },
  OPEN: { label: "Open", bg: "bg-red-500/10 text-red-500" },
  IN_PROGRESS: { label: "In Progress", bg: "bg-blue-500/10 text-blue-500" },
  RESOLVED: { label: "Resolved", bg: "bg-emerald-500/10 text-emerald-500" },
  REQUESTED: { label: "Requested", bg: "bg-amber-500/10 text-amber-500" },
  APPROVED: { label: "Approved", bg: "bg-emerald-500/10 text-emerald-500" },
  MAINTENANCE: { label: "Maintenance", bg: "bg-amber-500/10 text-amber-500" },
  AVAILABLE: { label: "Available", bg: "bg-emerald-500/10 text-emerald-500" },
  OCCUPIED: { label: "Occupied", bg: "bg-red-500/10 text-red-500" },
  RESERVED: { label: "Reserved", bg: "bg-blue-500/10 text-blue-500" },
  BLOCKED: { label: "Blocked", bg: "bg-slate-500/10 text-slate-400" },
};

export const NOTIFICATION_ICONS = {
  PAYMENT_APPROVED: "✅",
  PAYMENT_REJECTED: "❌",
  PAYMENT_PROOF_SUBMITTED: "📤",
  REFUND_PROCESSED: "💸",
  FINAL_SETTLEMENT_APPROVED: "🤝",
  FINAL_SETTLEMENT_REJECTED: "⚠️",
  ABSENCE_APPROVED: "📅",
  ABSENCE_REJECTED: "🚫",
  COMPLAINT_UPDATED: "💬",
  BED_CHANGE_APPROVED: "🛏️",
  BED_CHANGE_REJECTED: "❌",
  BED_CHANGE_EXECUTED: "✅",
  EXIT_NOTICE_ACCEPTED: "🚪",
  EXIT_MOVED_TO_SETTLEMENT: "📋",
  RENT_GENERATED: "💰",
};

export const CHART_COLORS = {
  primary: "#6366f1",
  success: "#10b981",
  danger: "#ef4444",
  warning: "#f59e0b",
  info: "#3b82f6",
  purple: "#8b5cf6",
  teal: "#14b8a6",
};
