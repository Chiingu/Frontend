import type { ReactNode } from "react";
import { Info } from "lucide-react";

export default function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-info-line bg-info-bg p-4 text-xs leading-relaxed text-info">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{children}</p>
    </div>
  );
}
