const baseInputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 placeholder:text-gray-400";

function FieldShell({ label, helper, required, children }) {
  return (
    <div>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          {label}
          {required ? <span className="text-red-500"> *</span> : null}
        </label>
      )}
      {children}
      {helper ? <p className="mt-1.5 text-xs text-gray-500">{helper}</p> : null}
    </div>
  );
}

export function TextInput({
  label,
  helper,
  required,
  className = "",
  ...props
}) {
  return (
    <FieldShell label={label} helper={helper} required={required}>
      <input
        className={`${baseInputClass} ${className}`.trim()}
        required={required}
        {...props}
      />
    </FieldShell>
  );
}

export function TextAreaInput({
  label,
  helper,
  required,
  className = "",
  ...props
}) {
  return (
    <FieldShell label={label} helper={helper} required={required}>
      <textarea
        className={`${baseInputClass} min-h-[110px] resize-y ${className}`.trim()}
        required={required}
        {...props}
      />
    </FieldShell>
  );
}

export function SelectInput({
  label,
  helper,
  required,
  className = "",
  children,
  ...props
}) {
  return (
    <FieldShell label={label} helper={helper} required={required}>
      <select
        className={`${baseInputClass} appearance-none bg-[linear-gradient(45deg,transparent_50%,#6b7280_50%),linear-gradient(135deg,#6b7280_50%,transparent_50%)] bg-[position:calc(100%-18px)_calc(50%+1px),calc(100%-12px)_calc(50%+1px)] bg-[size:6px_6px,6px_6px] bg-no-repeat pr-10 ${className}`.trim()}
        required={required}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
}

export function FileInput({ label, helper, className = "", ...props }) {
  return (
    <FieldShell label={label} helper={helper}>
      <input
        className={`w-full rounded-xl border border-dashed border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-500 shadow-sm file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-blue-700 ${className}`.trim()}
        {...props}
      />
    </FieldShell>
  );
}

export function CurrencyInput({
  label,
  helper,
  required,
  value,
  onValueChange,
  className = "",
  ...props
}) {
  const digits = String(value || "").replace(/\D/g, "");
  const formatted = digits
    ? `Rp ${Number(digits).toLocaleString("id-ID")}`
    : "";

  return (
    <FieldShell label={label} helper={helper} required={required}>
      <input
        type="text"
        inputMode="numeric"
        value={formatted}
        onChange={(e) => onValueChange?.(e.target.value.replace(/\D/g, ""))}
        className={`${baseInputClass} ${className}`.trim()}
        required={required}
        {...props}
      />
    </FieldShell>
  );
}
