import { STATUS_CONFIG } from "../../constants";

const SIZE = {
  xs: "px-1.5 py-0.5 text-[10px]",
  sm: "px-2 py-0.5 text-[11px]",
  md: "px-3 py-1 text-xs",
};

const StatusBadge = ({ status, size = "sm" }) => {
  const config = STATUS_CONFIG[status];
  const isPending =
    status === "PENDING" || status === "REQUESTED" || status === "OPEN";

  return (
    <span
      className={`badge font-semibold tracking-wide ${SIZE[size] ?? SIZE.sm} ${
        config?.bg ??
        "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
      }`}
    >
      {isPending && (
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-current mr-1.5 animate-pulse-soft" />
      )}
      {config?.label ?? status?.replace(/_/g, " ")}
    </span>
  );
};

export default StatusBadge;
