import Card from "../../Card";
import { Inbox } from "lucide-react";
import TextLink from "../../TextLink";
import { formatMAD } from "../../../lib/format";
import { useTransactions } from "../../../hooks/useTransactions";

export default function RecentPaymentsCard({
  className,
}: {
  className: string;
}) {
  const { transactions, loading, error } = useTransactions();

  let body;
  if (loading) {
    body = (
      <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
        <p className="text-sm text-muted">Loading payments…</p>
      </div>
    );
  }
  if (error) {
    body = (
      <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
        <p className="text-sm text-muted">{error}</p>
      </div>
    );
  }

  if (transactions.length === 0) {
    body = (
      <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
        <span className="mb-1 flex size-12 items-center justify-center rounded-full bg-field text-slate">
          <Inbox className="size-5" />
        </span>
        <p className="text-sm font-semibold text-ink">No payments yet</p>
        <p className="max-w-xs text-sm text-muted">
          When a client pays your linked account, it shows up here, already
          split.
        </p>
      </div>
    );
  }

  if (transactions.length > 0) {
    body = (
      <div className="flex flex-col gap-3">
        {transactions.slice(0, 5).map((transaction) => (
          <Card
            key={transaction.id}
            className="flex flex-col gap-2 p-4 sm:flex-row sm:justify-between"
          >
            <div className="flex  justify-between items-center gap-2">
              <span className="text-sm font-medium text-ink">
                {transaction.reference}
              </span>
              <span className="rounded-full bg-sand px-2 py-0.5 text-xs text-muted">
                {transaction.status}
              </span>
            </div>
            <span className="text-sm font-semibold text-ink tabular-nums sm:text-right">
              {formatMAD(transaction.amount)}
            </span>
          </Card>
        ))}
      </div>
    );
  }
  return (
    <Card className={`flex flex-col p-6 sm:p-8" ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Recent payments
        </h2>
        <TextLink to="/activity" className="text-sm">
          View all
        </TextLink>
      </div>
      {body}
    </Card>
  );
}
