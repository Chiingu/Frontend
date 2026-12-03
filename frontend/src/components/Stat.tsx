import { formatAmount } from "../lib/format";

interface StatProps {
  label: string;
  value: number;
  /** One short line explaining what the number is. */
  hint?: string;
}

/** A label, a large MAD amount and an optional explanation. Use inside a <dl>. */
export default function Stat({ label, value, hint }: StatProps) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="mt-1 text-xl font-bold tracking-tight text-ink tabular-nums sm:text-2xl">
        {formatAmount(value)} <span className="text-sm font-medium text-muted">MAD</span>
      </dd>
      {hint && <dd className="mt-0.5 text-xs text-muted">{hint}</dd>}
    </div>
  );
}
