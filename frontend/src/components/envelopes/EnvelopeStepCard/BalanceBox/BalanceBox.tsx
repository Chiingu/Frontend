import { formatMAD } from "../../../../lib/format";

interface BalanceBoxProps {
  balance: number;
  share: number;
}

export default function BalanceBox({ balance, share }: BalanceBoxProps) {
  return (
    <div className="rounded-xl bg-sand p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-muted">Balance</p>
          <p className="mt-1 text-sm font-bold text-ink tabular-nums">
            {formatMAD(balance)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-muted">Share of total</p>
          <p className="mt-1 text-sm font-bold text-ink tabular-nums">{share}%</p>
        </div>
      </div>
    </div>
  );
}
