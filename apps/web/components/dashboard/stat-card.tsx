import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  variant?: "default" | "success" | "danger";
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  variant = "default",
}: StatCardProps) {

  const styles = {
    default: "bg-zinc-100 text-zinc-700",
    success: "bg-emerald-50 text-emerald-600",
    danger: "bg-red-50 text-red-600",
  };

  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-5">

      <div className="flex items-center justify-between">

        <p className="text-sm font-medium text-zinc-500">
          {title}
        </p>

        <div className={`rounded-lg p-2 ${styles[variant]}`}>
          <Icon size={18} />
        </div>

      </div>

      <p className="mt-4 text-3xl font-semibold tracking-tight">
        {value}
      </p>

      <p className="mt-2 text-xs text-zinc-500">
        {description}
      </p>

    </article>
  );
}