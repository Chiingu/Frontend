import type { RuleView } from "../../../lib/rules";
import Card from "../../Card";
import RuleSummary from "./RuleSummary/RuleSummary";
import RuleControls from "./RuleControls/RuleControls";
import RuleForm from "./RuleForm/RuleForm";

type RuleRowProps = {
  rule: RuleView;
  editing: boolean;
  onEdit: () => void;
  onToggle: (enabled: boolean) => void;
  onSave: (next: { value: number; cap?: number }) => void;
  onCancel: () => void;
};

export default function RuleRow({
  rule,
  editing,
  onEdit,
  onToggle,
  onSave,
  onCancel,
}: RuleRowProps) {
  return (
    <Card
      className={
        editing
          ? "flex flex-col gap-4 p-4"
          : "flex items-center justify-between gap-3 p-4"
      }
    >
      {editing ? (
        <RuleForm rule={rule} onSave={onSave} onCancel={onCancel} />
      ) : (
        <>
          <RuleSummary rule={rule} />
          <RuleControls
            enabled={rule.enabled}
            onToggle={onToggle}
            onEdit={onEdit}
          />
        </>
      )}
    </Card>
  );
}
