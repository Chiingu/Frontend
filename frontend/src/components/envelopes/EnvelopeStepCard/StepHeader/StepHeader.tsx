import type { Envelope } from "../../../../lib/envelopes";
import EnvelopeIcon from "../../../EnvelopeIcon";

type StepHeaderProps =  {
  envelope: Envelope;
  step: number;
}

export default function StepHeader({ envelope, step }: StepHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <EnvelopeIcon envelope={envelope} />
        <div>
          <p className="text-xs font-medium text-muted">Step {step}</p>
          <p className="text-sm font-semibold text-ink">{envelope.name}</p>
        </div>
      </div>
      <span className="rounded-full bg-sand px-3 py-1 text-xs text-muted">
        {envelope.rule}
      </span>
    </div>
  );
}
