import { useState } from "react";
import PageHeader from "../components/PageHeader";
import RuleRow from "../components/rules/RuleRow/RuleRow";
import type { RuleView } from "../lib/rules";
import { useProfile } from "../lib/profile";

export default function Rules() {
  const { profile, updateProfile } = useProfile();
  const { rules } = profile;

  // TODO: enabled flags move to the backend rule model (services seam).
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>({
    "Rent lock": true,
    Tax: true,
    "Savings (capped)": true,
    "Free to spend": true,
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  const rows: RuleView[] = [
    { index: 1, name: "Rent lock", type: "lock_fixed", value: rules.rentAmount, cap: rules.rentAmount, enabled: enabledMap["Rent lock"], editable: ["value"] },
    { index: 2, name: "Tax", type: "percentage", value: rules.taxPercentage, enabled: enabledMap["Tax"], editable: ["value"] },
    { index: 3, name: "Savings (capped)", type: "percentage", value: rules.savingsPercentage, cap: rules.savingsLimit, enabled: enabledMap["Savings (capped)"], editable: ["value", "cap"] },
    { index: 4, name: "Free to spend", type: "percentage", value: rules.spendPercentage, enabled: enabledMap["Free to spend"], editable: ["value"] },
  ];

  function saveRule(row: RuleView, next: { value: number; cap?: number }) {
    if (row.name === "Rent lock") {
      updateProfile({ rules: { ...rules, rentAmount: next.value } });
    } else if (row.name === "Tax") {
      updateProfile({ rules: { ...rules, taxPercentage: next.value } });
    } else if (row.name === "Savings (capped)") {
      updateProfile({ rules: { ...rules, savingsPercentage: next.value, savingsLimit: next.cap ?? rules.savingsLimit } });
    } else if (row.name === "Free to spend") {
      updateProfile({ rules: { ...rules, spendPercentage: next.value } });
    }
    setEditingId(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Rules"
        description="Rules run automatically on every incoming payment, from top to bottom."
      />
      <div className="flex flex-col gap-3">
        {rows.map((row) => (
          <RuleRow
            key={row.name}
            rule={row}
            editing={editingId === row.name}
            onEdit={() => setEditingId(row.name)}
            onToggle={(enabled) => setEnabledMap({ ...enabledMap, [row.name]: enabled })}
            onSave={(next) => saveRule(row, next)}
            onCancel={() => setEditingId(null)}
          />
        ))}
      </div>
    </div>
  );
}
