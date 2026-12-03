type SwitchProps = {
  checked: boolean;
  onChange: (value: boolean) => void;
};

export default function Switch({ checked, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative  inline-flex h-6 w-10 shrink-0 ${checked ? "bg-accent" : "bg-field"} rounded-full transition-colors`}
    >
      <span
        className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-card transition-transform ${checked ? "translate-x-4" : "translate-x-0"}`}
      />
    </button>
  );
}
