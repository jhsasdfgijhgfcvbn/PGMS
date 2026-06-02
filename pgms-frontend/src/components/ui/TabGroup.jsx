const ACTIVE = {
  blue: "bg-blue-500 text-white shadow-sm",
  green: "bg-emerald-500 text-white shadow-sm",
  indigo: "bg-[var(--role-color)] text-white shadow-sm",
  red: "bg-red-500 text-white shadow-sm",
  purple: "bg-violet-500 text-white shadow-sm",
  amber: "bg-amber-500 text-white shadow-sm",
  role: "bg-[var(--role-color)] text-white shadow-sm",
};

const TabGroup = ({
  tabs,
  activeTab,
  onChange,
  color = "role",
  compact = false,
}) => {
  const activeClass = ACTIVE[color] ?? ACTIVE.role;

  return (
    <div className={`flex flex-wrap gap-1.5 ${compact ? "" : ""}`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.value;
        return (
          <button
            key={tab.value}
            onClick={() => onChange(tab.value)}
            className={`flex items-center gap-1.5 rounded-xl font-semibold transition-all duration-200 ${
              compact ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm"
            } ${
              isActive
                ? activeClass
                : "bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--role-muted)]"
            }`}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  isActive
                    ? "bg-white/25"
                    : "bg-[var(--border)] text-[var(--text-tertiary)]"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default TabGroup;
