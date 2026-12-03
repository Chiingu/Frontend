import { cn } from "../../../../lib/cn";
import { formatAmount } from "../../../../lib/format";

interface PresetChipsProps {
  selectedValue: number;
  onSelect: (value: string) => void;
}

const presets = [1000, 5000, 10000];

export default function PresetChips({
  selectedValue,
  onSelect,
}: PresetChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {presets.map((preset) => (
        <button
          key={preset}
          type="button"
          onClick={() => onSelect(String(preset))}
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
            selectedValue === preset
              ? "border-accent bg-accent/10 text-slate"
              : "border-line text-muted hover:bg-sand",
          )}
        >
          {formatAmount(preset)}
        </button>
      ))}
    </div>
  );
}
