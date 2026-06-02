const Row = ({
    label,
    value,
    highlight = false,
    negative = false,
    children,
  }) => (
    <div
      className={`flex justify-between items-center py-2.5 text-sm ${
        highlight ? "font-bold" : ""
      }`}
      style={{ borderBottom: "1px solid var(--border)" }}
    >
      <span className="text-[var(--text-tertiary)]">{label}</span>
      {children ?? (
        <span
          className={
            highlight
              ? "text-[var(--text-primary)] text-base"
              : negative
              ? "text-emerald-500"
              : "text-[var(--text-secondary)] font-medium"
          }
        >
          {value ?? "—"}
        </span>
      )}
    </div>
  );
  
  export default Row;
  