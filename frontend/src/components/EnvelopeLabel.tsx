import EnvelopeIcon from "./EnvelopeIcon";
import type { Envelope } from "../lib/envelopes";

interface EnvelopeLabelProps {
  envelope: Envelope;
  /** One line under the name, e.g. what the envelope receives. */
  detail: string;
}

/** Envelope badge with its name and a line of detail beside it. */
export default function EnvelopeLabel({ envelope, detail }: EnvelopeLabelProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <EnvelopeIcon envelope={envelope} />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink">{envelope.name}</p>
        <p className="text-xs leading-relaxed text-muted">{detail}</p>
      </div>
    </div>
  );
}
