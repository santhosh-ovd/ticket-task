interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  value: string;
  options: SelectOption[];
  label?: string;
  ariaLabel?: string;
  placeholderOption?: string;
  disabled?: boolean;
  className?: string;
  onChange: (value: string) => void;
}

export function SelectField({
  value,
  options,
  label,
  ariaLabel,
  placeholderOption,
  disabled = false,
  className = "",
  onChange,
}: SelectFieldProps) {
  const selectElement = (
    <select
      value={value}
      disabled={disabled}
      aria-label={ariaLabel ?? label}
      onChange={(e) => onChange(e.target.value)}
      className={`rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-slate-500 focus:outline-none disabled:opacity-60 ${label ? "mt-1 w-full" : ""} ${className}`}
    >
      {placeholderOption && <option value="">{placeholderOption}</option>}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );

  if (!label) {
    return selectElement;
  }

  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      {selectElement}
    </label>
  );
}
