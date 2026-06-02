// Inline SVG illustrations — no external files needed
// All SVG functions use the `color` param for theme-aware fills

const SVGs = {
  inbox: (color) => (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <rect
        x="8"
        y="20"
        width="48"
        height="36"
        rx="6"
        fill={color}
        fillOpacity="0.08"
        stroke={color}
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />
      <path
        d="M8 34h14l4 6h12l4-6h14"
        stroke={color}
        strokeOpacity="0.4"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M24 12h16M20 17h24"
        stroke={color}
        strokeOpacity="0.25"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  // eslint-disable-next-line no-unused-vars
  success: (_color) => (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <circle
        cx="32"
        cy="32"
        r="24"
        fill="#10b981"
        fillOpacity="0.08"
        stroke="#10b981"
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />
      <path
        d="M20 32l8 9 16-18"
        stroke="#10b981"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  search: (color) => (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <circle
        cx="28"
        cy="28"
        r="16"
        fill={color}
        fillOpacity="0.08"
        stroke={color}
        strokeOpacity="0.25"
        strokeWidth="1.5"
      />
      <path
        d="M39 39l12 12"
        stroke={color}
        strokeOpacity="0.4"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M22 28h12M28 22v12"
        stroke={color}
        strokeOpacity="0.3"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  money: (color) => (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <rect
        x="8"
        y="18"
        width="48"
        height="30"
        rx="6"
        fill={color}
        fillOpacity="0.08"
        stroke={color}
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />
      <circle
        cx="32"
        cy="33"
        r="8"
        fill={color}
        fillOpacity="0.1"
        stroke={color}
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />
      <path
        d="M32 27v2M32 37v2M29 30.5c0-1.4 1.3-2.5 3-2.5s3 1.1 3 2.5-1.3 2.5-3 2.5-3 1.1-3 2.5 1.3 2.5 3 2.5 3-1.1 3-2.5"
        stroke={color}
        strokeOpacity="0.5"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  ),
  bed: (color) => (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <rect
        x="8"
        y="28"
        width="48"
        height="20"
        rx="4"
        fill={color}
        fillOpacity="0.08"
        stroke={color}
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />
      <rect
        x="18"
        y="20"
        width="28"
        height="12"
        rx="4"
        fill={color}
        fillOpacity="0.06"
        stroke={color}
        strokeOpacity="0.15"
        strokeWidth="1.5"
      />
      <path
        d="M10 48v6M54 48v6"
        stroke={color}
        strokeOpacity="0.3"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle
        cx="26"
        cy="26"
        r="3"
        fill={color}
        fillOpacity="0.15"
        stroke={color}
        strokeOpacity="0.3"
        strokeWidth="1.2"
      />
    </svg>
  ),
  users: (color) => (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <circle
        cx="24"
        cy="22"
        r="9"
        fill={color}
        fillOpacity="0.08"
        stroke={color}
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />
      <path
        d="M8 48c0-8.8 7.2-16 16-16"
        stroke={color}
        strokeOpacity="0.25"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle
        cx="42"
        cy="24"
        r="7"
        fill={color}
        fillOpacity="0.1"
        stroke={color}
        strokeOpacity="0.25"
        strokeWidth="1.5"
      />
      <path
        d="M28 48c0-7.7 6.3-14 14-14"
        stroke={color}
        strokeOpacity="0.3"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  complaint: (color) => (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <rect
        x="10"
        y="12"
        width="36"
        height="28"
        rx="6"
        fill={color}
        fillOpacity="0.08"
        stroke={color}
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />
      <path
        d="M10 34l6 8 6-6"
        stroke={color}
        strokeOpacity="0.15"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M18 22h20M18 28h14"
        stroke={color}
        strokeOpacity="0.3"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle
        cx="48"
        cy="42"
        r="10"
        fill="#10b981"
        fillOpacity="0.1"
        stroke="#10b981"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />
      <path
        d="M44 42l3 3 6-6"
        stroke="#10b981"
        strokeOpacity="0.7"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  calendar: (color) => (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <rect
        x="8"
        y="14"
        width="48"
        height="42"
        rx="6"
        fill={color}
        fillOpacity="0.06"
        stroke={color}
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />
      <path d="M8 26h48" stroke={color} strokeOpacity="0.2" strokeWidth="1.5" />
      <path
        d="M22 8v12M42 8v12"
        stroke={color}
        strokeOpacity="0.3"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="24" cy="38" r="3" fill={color} fillOpacity="0.2" />
      <circle cx="32" cy="38" r="3" fill={color} fillOpacity="0.15" />
      <circle cx="40" cy="38" r="3" fill={color} fillOpacity="0.1" />
    </svg>
  ),
  shield: (color) => (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <path
        d="M32 8L12 16v16c0 13.3 8.7 25.7 20 29 11.3-3.3 20-15.7 20-29V16L32 8z"
        fill={color}
        fillOpacity="0.07"
        stroke={color}
        strokeOpacity="0.2"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M24 32l6 6 10-10"
        stroke={color}
        strokeOpacity="0.4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  chart: (color) => (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <rect
        x="8"
        y="8"
        width="48"
        height="48"
        rx="6"
        fill={color}
        fillOpacity="0.06"
        stroke={color}
        strokeOpacity="0.15"
        strokeWidth="1.5"
      />
      <path
        d="M16 44l10-14 10 8 12-18"
        stroke={color}
        strokeOpacity="0.4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="26" cy="30" r="3" fill={color} fillOpacity="0.3" />
      <circle cx="36" cy="38" r="3" fill={color} fillOpacity="0.2" />
    </svg>
  ),
};

const CONTEXT_MAP = [
  {
    keys: ["caught up", "no pending", "no active", "all read"],
    type: "success",
    color: "#10b981",
  },
  {
    keys: ["no tenant", "no warden", "no user"],
    type: "users",
    color: "var(--role-color)",
  },
  {
    keys: ["no room", "no bed", "bed"],
    type: "bed",
    color: "var(--role-color)",
  },
  {
    keys: ["no rent", "no settlement", "no payment", "finance"],
    type: "money",
    color: "var(--role-color)",
  },
  {
    keys: ["no complaint", "complaint resolved"],
    type: "complaint",
    color: "var(--role-color)",
  },
  {
    keys: ["no absence", "absence"],
    type: "calendar",
    color: "var(--role-color)",
  },
  { keys: ["no audit", "audit"], type: "shield", color: "var(--role-color)" },
  {
    keys: ["no match", "no result", "search"],
    type: "search",
    color: "var(--role-color)",
  },
  { keys: ["no data", "chart"], type: "chart", color: "var(--role-color)" },
];

const getIllustration = (title = "", message = "") => {
  const text = `${title} ${message}`.toLowerCase();
  for (const { keys, type, color } of CONTEXT_MAP) {
    if (keys.some((k) => text.includes(k))) return { type, color };
  }
  return { type: "inbox", color: "var(--role-color)" };
};

const EmptyState = ({
  title = "Nothing here yet",
  message = "No data available",
  action,
}) => {
  const { type, color } = getIllustration(title, message);
  const IllustrationFn = SVGs[type] ?? SVGs.inbox;

  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center animate-fade-in">
      <div className="mb-5 animate-bounce-subtle">{IllustrationFn(color)}</div>
      <h4
        className="text-sm font-semibold mb-1"
        style={{ color: "var(--text-primary)" }}
      >
        {title}
      </h4>
      <p
        className="text-xs max-w-xs leading-relaxed"
        style={{ color: "var(--text-tertiary)" }}
      >
        {message}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};

export default EmptyState;
