import Input from "../../../../Input";

type CapSectionProps = {
  ruleName: string;
  capEnabled: boolean;
  onCapEnabledChange: (next: boolean) => void;
  cap: string;
  onCapChange: (next: string) => void;
};

export default function CapSection({
  ruleName,
  capEnabled,
  onCapEnabledChange,
  cap,
  onCapChange,
}: CapSectionProps) {
  return (
    <>
      <label className="flex items-center gap-2 text-sm text-muted">
        <input
          type="checkbox"
          checked={capEnabled}
          onChange={(event) => onCapEnabledChange(event.target.checked)}
          className="size-4"
        />
        Only run while {ruleName} balance is below a cap
      </label>

      {capEnabled && (
        <Input
          id="rule-cap"
          label="Cap (MAD)"
          type="number"
          inputMode="decimal"
          min={1}
          step="1"
          value={cap}
          onChange={(event) => onCapChange(event.target.value)}
        />
      )}
    </>
  );
}
