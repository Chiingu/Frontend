import { formatAmount } from "../../../../lib/format";

interface StatBoxProps {
  label: string;
  value: number;
  hint: string;
}

export default function StatBox({ label, value, hint }: StatBoxProps) {
  return (
    <div>
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold tracking-tight text-ink tabular-nums">
        {`${formatAmount(value)} ` }
        <span className="text-sm font-medium text-muted">MAD</span>
      </p>
      <p className="mt-0.5 text-xs text-muted">{hint}</p>
    </div>
  );
}
