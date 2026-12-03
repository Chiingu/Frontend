import SplitBar from "./SplitBar";
import { balances } from "../lib/balances";
import { cn } from "../lib/cn";
import { envelopeIds, envelopes } from "../lib/envelopes";
import { formatMAD } from "../lib/format";
import type { Rules } from "../lib/profile";
import { splitPayment } from "../lib/split";

interface SplitPreviewProps {
  amount: number;
  rules: Rules;
  /** Shown before the amount, e.g. "Split of" or "Example payment". */
  title?: string;
}

/** How one payment would be split by `rules`: the amount, a SplitBar and one line per envelope. */
export default function SplitPreview({ amount, rules, title = "Split of" }: SplitPreviewProps) {
  const parts = splitPayment(amount, rules, balances);

  return (
    <div className="flex flex-col gap-4 text-left">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs font-medium text-muted">{title}</span>
        <span className="text-lg font-bold tracking-tight text-ink tabular-nums">{formatMAD(amount)}</span>
      </div>

      <SplitBar values={parts} label={`How ${formatMAD(amount)} would be split`} />

      <ul className="flex flex-col gap-2.5" aria-live="polite">
        {envelopeIds.map((id) => (
          <li key={id} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2.5 text-ink">
              <span className={cn("size-2.5 shrink-0 rounded-full", envelopes[id].bar)} aria-hidden />
              {envelopes[id].name}
            </span>
            <span className="flex items-baseline gap-2 tabular-nums">
              <span className="font-semibold whitespace-nowrap text-ink">{formatMAD(parts[id])}</span>
              <span className="w-9 text-right text-xs text-muted">
                {amount > 0 ? Math.round((parts[id] / amount) * 100) : 0}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
