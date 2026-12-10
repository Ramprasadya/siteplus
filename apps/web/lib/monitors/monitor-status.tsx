import type { MonitorData } from "./monitor.types";

interface MonitorStatusProps {
  monitor: MonitorData;
}

export function MonitorStatus({
  monitor,
}: MonitorStatusProps) {
  const status = !monitor.isActive
    ? "paused"
    : monitor.scheduleStatus === "failed"
      ? "failed"
      : monitor.scheduleStatus === "pending"
        ? "pending"
        : monitor.status;

  const styles = {
    up: "bg-emerald-50 text-emerald-700",
    down: "bg-red-50 text-red-700",
    pending: "bg-amber-50 text-amber-700",
    paused: "bg-zinc-100 text-zinc-600",
    failed: "bg-orange-50 text-orange-700",
  };

  const dots = {
    up: "bg-emerald-500",
    down: "bg-red-500",
    pending: "bg-amber-500",
    paused: "bg-zinc-400",
    failed: "bg-orange-500",
  };

  return (
    <span
      className={`inline-flex items-center gap-2
        rounded-full px-3 py-1 text-xs font-medium
        capitalize ${styles[status]}`}
    >
      <span
        className={`size-2 rounded-full ${dots[status]}`}
      />

      {status === "failed"
        ? "Scheduling failed"
        : status}
    </span>
  );
}