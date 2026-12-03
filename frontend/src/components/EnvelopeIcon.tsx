import { cn } from "../lib/cn";
import type { Envelope } from "../lib/envelopes";

export default function EnvelopeIcon({ envelope }: { envelope: Envelope }) {
  const Icon = envelope.icon;

  return (
    <span
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-2xl",
        envelope.tone,
      )}
    >
      <Icon className="size-5" />
    </span>
  );
}
