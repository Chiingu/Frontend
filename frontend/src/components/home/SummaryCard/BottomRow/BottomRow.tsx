import TextLink from "../../../TextLink";
import { ArrowRight } from "lucide-react";
import { useWallets } from "../../../../hooks/useWallets";

export default function BottomRow() {
  const { wallets } = useWallets();
  let total = 0;
  for (const wallet of wallets) 
    total = total + wallet.balance;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-muted">
      <p>
        {total === 0
          ? "Your envelopes fill up as soon as the first payment arrives."
          : "Each payment is split across your envelopes automatically."}
      </p>

      <TextLink to="/envelopes" className="inline-flex items-center gap-1">
        See each envelope
        <ArrowRight className="size-3.5" />
      </TextLink>
    </div>
  );
}
