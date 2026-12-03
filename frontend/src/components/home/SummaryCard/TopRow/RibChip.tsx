import { CreditCard } from "lucide-react";

export default function RibChip({ rib }: { rib: string }) {
  return (
    <span className="inline-flex  gap-2 rounded-full bg-field px-3 py-1.5 text-xs font-medium text-slate tabular-nums">
      <CreditCard className="size-3.5" />
      •••• {rib}
    </span>
  );
}
