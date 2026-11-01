export default function FormField({ id, label, required, error, hint, as = 'input', children, ...props }) {
  const Control = as;
  return (
    <div className="min-w-0 space-y-2">
      <label htmlFor={id} className="block text-[13px] text-slate-200">
        {label}
        {required && (
          <span className="ml-1 text-[#FF8C75]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <Control
        id={id}
        name={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`creation-input ${error ? '!border-[#FF8C75]' : ''}`}
        {...props}
      >
        {children}
      </Control>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-slate-400">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs text-[#A93624]">
          {error}
        </p>
      )}
    </div>
  );
}
