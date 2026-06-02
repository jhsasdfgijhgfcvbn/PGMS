/**
 * Format ISO datetime → "12 Jun 2025, 3:45 PM"
 */
export const formatDateTime = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

/**
 * Format ISO date → "12 Jun 2025"
 */
export const formatDate = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
};

/**
 * Format billing month "2025-06" → "June 2025"
 */
export const formatMonth = (ym) => {
  if (!ym) return "—";
  try {
    const [y, m] = ym.split("-");
    return new Date(+y, +m - 1).toLocaleString("en-IN", {
      month: "long",
      year: "numeric",
    });
  } catch {
    return ym;
  }
};

/**
 * "2 hours ago", "3 days ago", etc.
 */
export const formatDistanceToNow = (iso) => {
  if (!iso) return "";
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return formatDate(iso);
  } catch {
    return "";
  }
};

/**
 * Current month string "2025-06"
 */
export const currentMonth = () => new Date().toISOString().slice(0, 7);

/**
 * Previous month string "2025-05"
 */
export const prevMonth = () => {
  const d = new Date();
  d.setMonth(d.getMonth() - 1);
  return d.toISOString().slice(0, 7);
};
