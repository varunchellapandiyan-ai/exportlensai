export function FormField({ label, id, error, required, children, hint }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

export function Input({ id, value, onChange, placeholder, maxLength, type = 'text', required, className = '' }) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      maxLength={maxLength}
      required={required}
      className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-gray-900/50 text-gray-900 dark:text-gray-100
        border-gray-300 dark:border-gray-600 placeholder-gray-400 dark:placeholder-gray-500
        focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
        disabled:opacity-50 ${className}`}
    />
  );
}

export function Textarea({ id, value, onChange, placeholder, rows = 3, maxLength, required, className = '' }) {
  return (
    <textarea
      id={id}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      maxLength={maxLength}
      required={required}
      className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-gray-900/50 text-gray-900 dark:text-gray-100
        border-gray-300 dark:border-gray-600 placeholder-gray-400 dark:placeholder-gray-500
        focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent
        resize-none disabled:opacity-50 ${className}`}
    />
  );
}
