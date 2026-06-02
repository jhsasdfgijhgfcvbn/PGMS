const ProgressBar = ({
  value = 0,
  max = 100,
  label,
  showPercent = true,
  height = "h-2",
  color,
}) => {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div className="space-y-1.5">
      {(label || showPercent) && (
        <div className="flex items-center justify-between">
          {label && (
            <span className="text-xs text-[var(--text-tertiary)]">{label}</span>
          )}
          {showPercent && (
            <span
              className="text-xs font-bold"
              style={{ color: "var(--role-color)" }}
            >
              {pct}%
            </span>
          )}
        </div>
      )}
      <div className={`progress-bar-track ${height} w-full`}>
        <div
          className="progress-bar-fill"
          style={{
            width: `${pct}%`,
            background: color ?? "var(--role-color)",
          }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
