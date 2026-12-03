import { useState } from "react";
import Input from "../../../Input";
import CapSection from "./CapSection/CapSection";
import FormButtons from "./FormButtons/FormButtons";
import type { RuleView } from "../../../../lib/rules";

type RuleFormProps = {
  rule: RuleView;
  onSave: (next: { value: number; cap?: number }) => void;
  onCancel: () => void;
};

export default function RuleForm({ rule, onSave, onCancel }: RuleFormProps) {
  const canEditCap = rule.editable.includes("cap");

  const [value, setValue] = useState(String(rule.value));
  const [capEnabled, setCapEnabled] = useState(rule.cap !== undefined);
  const [cap, setCap] = useState(
    rule.cap !== undefined ? String(rule.cap) : "",
  );

  const numValue = Number(value);
  const numCap = Number(cap);
  const valueLabel =
    rule.type === "lock_fixed"
      ? "Fixed amount (MAD)"
      : "Share of what's left (%)";

  const invalid =
    numValue <= 0 ||
    (rule.type === "percentage" && numValue > 100) ||
    (canEditCap && capEnabled && numCap <= 0);

  const nextCap = canEditCap ? numCap : rule.cap;

  return (
    <div className="flex flex-col gap-4">
      <Input
        id={`rule-value-${rule.index}`}
        label={valueLabel}
        type="number"
        inputMode="decimal"
        min={1}
        max={rule.type === "percentage" ? 100 : undefined}
        step={rule.type === "percentage" ? 1 : "1"}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />

      {canEditCap && (
        <CapSection
          ruleName={rule.name}
          capEnabled={capEnabled}
          onCapEnabledChange={setCapEnabled}
          cap={cap}
          onCapChange={setCap}
        />
      )}

      <FormButtons
        disabled={invalid}
        onSave={() => onSave({ value: numValue, cap: nextCap })}
        onCancel={onCancel}
      />
    </div>
  );
}
