import type { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "neutral" | "good" | "warn" | "bad";
  hint?: string;
};

const tones = {
  neutral: "text-neutral-600 bg-neutral-100",
  good: "text-emerald-700 bg-emerald-100",
  warn: "text-amber-700 bg-amber-100",
  bad: "text-red-700 bg-red-100",
};

export function StatCard({ label, value, icon: Icon, tone = "neutral", hint }: Props) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5 transition-shadow hover:shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">
          {label}
        </span>
        <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${tones[tone]}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-3 text-2xl font-semibold tabular-nums">{value}</div>
      {hint && <div className="mt-1 text-xs text-neutral-500">{hint}</div>}
    </div>
  );
}
