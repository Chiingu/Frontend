import { cn } from "../lib/cn";

interface ProgressProps {
  value: number;
  max: number;
  /** Read by screen readers, e.g. "Rent: 0.00 MAD of 3,500.00 MAD". */
  label: string;
  className?: string;
}

/** Thin bar showing how full something is (capped at 100%). */
export default function Progress({ value, max, label, className }: ProgressProps) {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("h-1.5 overflow-hidden rounded-full bg-field", className)}
    >
      <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
    </div>
  );
}
