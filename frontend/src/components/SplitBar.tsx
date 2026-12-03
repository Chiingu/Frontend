import { sumOf, type Balances } from "../lib/balances";
import { envelopeIds, envelopes } from "../lib/envelopes";
import { formatMAD } from "../lib/format";

interface SplitBarProps {
  values: Balances;
  /** Describes the bar for screen readers, e.g. "How 10,000.00 MAD would be split". */
  label: string;
}

/** One bar divided into a coloured segment per envelope, sized by its share. Empty (grey) when everything is 0. */
export default function SplitBar({ values, label }: SplitBarProps) {
  const total = sumOf(values);

  return (
    <div role="img" aria-label={label} className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-field">
      {total > 0 &&
        envelopeIds
          .filter((id) => values[id] > 0)
          .map((id) => (
            <div
              key={id}
              title={`${envelopes[id].name}: ${formatMAD(values[id])}`}
              className={envelopes[id].bar}
              style={{ width: `${(values[id] / total) * 100}%` }}
            />
          ))}
    </div>
  );
}
