import { formatAmount } from "./format";

export type EditableField = "value" | "cap";

export type RuleView = {
  index: number;
  name: string;
  type: "lock_fixed" | "percentage";
  value: number;
  cap?: number;
  enabled: boolean;
  editable: EditableField[];
};

export function describeRule(rule: RuleView) {
  const cap =
    rule.cap !== undefined
      ? `, only while ${rule.name} is below ${formatAmount(rule.cap)}`
      : "";
  return rule.type === "lock_fixed"
    ? `Lock ${formatAmount(rule.value)} MAD into ${rule.name}${cap}`
    : `Put ${rule.value}% of what's left into ${rule.name}${cap}`;
}
