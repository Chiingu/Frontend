import Card from "../../Card";
import { Fragment } from "react";
import SplitBar from "../../SplitBar";
import { ChevronRight } from "lucide-react";
import { type Balances, sumOf } from "../../../lib/balances";
import { envelopeIds, envelopes } from "../../../lib/envelopes";

export default function SplitOrderCard({balances} : {balances:Balances}) {
  const total = sumOf(balances);

  return (
    <Card className="flex flex-col gap-4 p-6 sm:p-8">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Split order
        </h2>
        <p className="mt-1 text-sm text-muted">
          Each rule takes its part, then passes the rest on.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {envelopeIds.map((id, index) => (
          <Fragment key={id}>
            {index > 0 && (
              <ChevronRight
                className="size-4 shrink-0 text-muted"
              />
            )}
            <span className="inline-flex gap-2 items-center  justify-center bg-sand rounded-full px-3 py-1.5 text-ink font-medium text-sm">
              <span
                className={`${envelopes[id].bar} rounded-full size-5 text-white flex items-center justify-center text-xs  font-semibold`}
              >
                {index + 1}
              </span>
              {envelopes[id].name}
            </span>
          </Fragment>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium text-muted">
          Where your money is now
        </p>

        <SplitBar values={balances} label="Where your money is now" />

        <p className="text-xs text-muted">
          {total === 0
            ? "Empty until the first payment arrives."
            : "Your money, distributed across the split order."}
        </p>
      </div>
    </Card>
  );
}
