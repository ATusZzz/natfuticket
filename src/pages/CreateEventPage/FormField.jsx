const numericValue = (value) => {
  const input = String(value ?? '');
  if (!/^\d*$/.test(input) && !/^\d{1,3}(?:\.\d{3})+$/.test(input)) return input;
  return input.replaceAll('.', '').replace(/^0+(?=\d)/, '');
};

const formatThousands = (value) => /^\d*$/.test(String(value ?? ''))
  ? String(value ?? '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  : value;

export default function FormField({
  id,
  label,
  required,
  error,
  hint,
  as = 'input',
  children,
  numericFormat = false,
  onChange,
  value,
  type,
  ...props
}) {
  const Control = as;
  const handleChange = numericFormat
    ? (event) => {
      let input = event.target.value;
      const { inputType = '', data } = event.nativeEvent || {};
      // Editing an already formatted number must not turn a grouping dot into a decimal.
      if (/^\d+$/.test(String(value ?? '')) && formatThousands(value).includes('.') &&
          /^\d[\d.]*$/.test(input) &&
          (inputType.startsWith('delete') || (inputType === 'insertText' && /^\d$/.test(data || '')))) {
        input = input.replaceAll('.', '');
      }
      const next = numericValue(input);
      onChange?.({ target: { value: next }, currentTarget: { value: next } });
    }
    : onChange;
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
        type={numericFormat ? 'text' : type}
        inputMode={numericFormat ? 'numeric' : props.inputMode}
        value={numericFormat ? formatThousands(value) : value}
        onChange={handleChange}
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
