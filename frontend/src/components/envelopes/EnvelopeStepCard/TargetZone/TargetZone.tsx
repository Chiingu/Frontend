import type { Envelope } from "../../../../lib/envelopes";
import { formatAmount, formatMAD } from "../../../../lib/format";
import Progress from "../../../Progress";

type TargetZoneProps = {
  envelope: Envelope;
  balance: number;
  target: number;
}

export default function TargetZone({ envelope, balance, target }: TargetZoneProps) {
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-muted">Target</span>
        <span className="tabular-nums text-muted">
          {formatAmount(balance)} / {formatAmount(target)}
        </span>
      </div>

      <Progress
        value={balance}
        max={target}
        label={`${envelope.name}: ${formatMAD(balance)} of ${formatMAD(target)}`}
      />

      <p className="text-xs tabular-nums text-muted">
        {formatAmount(target - balance)} MAD to go
      </p>
    </div>
  );
}
