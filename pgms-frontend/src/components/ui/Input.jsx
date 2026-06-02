const Input = ({ label, type = "text", icon, error, hint, ...props }) => (
  <div className="space-y-1.5 w-full">
    {label && (
      <label className="block text-[11px] font-bold text-[var(--text-tertiary)] uppercase tracking-widest">
        {label}
      </label>
    )}
    <div className="relative">
      {icon && (
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] [&>svg]:w-4 [&>svg]:h-4">
          {icon}
        </span>
      )}
      <input
        type={type}
        className={`w-full border rounded-xl py-2.5 text-sm transition-all bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] ${
          icon ? "pl-10 pr-4" : "px-4"
        } ${
          error
            ? "border-red-400 focus:border-red-400"
            : "border-[var(--border)] focus:border-[var(--role-color)]"
        }`}
        style={{ borderColor: error ? undefined : "var(--border)" }}
        {...props}
      />
    </div>
    {error && <p className="text-[11px] text-red-500">{error}</p>}
    {hint && !error && (
      <p className="text-[11px] text-[var(--text-tertiary)]">{hint}</p>
    )}
  </div>
);

export default Input;
