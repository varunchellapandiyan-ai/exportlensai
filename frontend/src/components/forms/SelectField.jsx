export function SelectField({ id, value, onChange, children, required, placeholder, className = '' }) {
  return (
    <select
      id={id}
      value={value}
      onChange={onChange}
      required={required}
      className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-gray-900/50 text-gray-900 dark:text-gray-100
        border-gray-300 dark:border-gray-600
        focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
        disabled:opacity-50 ${className}`}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {children}
    </select>
  );
}
