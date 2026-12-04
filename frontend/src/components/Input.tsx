export default function Input({
  id,
  name = id,
  label,
  error = "",
  action = null,
  ...props
}) {
  const errorId = `${id}-error`;

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-xs font-semibold text-ink">
          {label}
        </label>
        {action}
      </div>

      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="w-full rounded-2xl border border-transparent bg-field px-4 py-2.5 text-sm text-ink placeholder-muted transition-colors focus:border-forest focus:bg-white focus:outline-none"
        {...props}
      />

      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
