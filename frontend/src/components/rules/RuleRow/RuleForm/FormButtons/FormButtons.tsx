type FormButtonsProps = {
  disabled: boolean;
  onSave: () => void;
  onCancel: () => void;
};

export default function FormButtons({
  disabled,
  onSave,
  onCancel,
}: FormButtonsProps) {
  return (
    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={onCancel}
        className="rounded-full px-4 py-2 text-sm text-muted hover:bg-sand"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={disabled}
        className="rounded-full bg-slate px-4 py-2 text-sm font-medium text-white hover:bg-slate-hover disabled:opacity-50"
      >
        Save rule
      </button>
    </div>
  );
}
