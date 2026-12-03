import { Pencil } from "lucide-react";
import Switch from "../../Switch/Switch";

type RuleControlsProps = {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  onEdit: () => void;
};

export default function RuleControls({
  enabled,
  onToggle,
  onEdit,
}: RuleControlsProps) {
  return (
    <div className="flex shrink-0 items-center gap-3">
      <Switch checked={enabled} onChange={onToggle} />

      {
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm text-ink hover:bg-sand"
        >
          <Pencil className="size-3.5" />
          Edit rule
        </button>
      }
    </div>
  );
}
