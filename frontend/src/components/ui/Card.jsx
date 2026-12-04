export function Card({ children, className = '', gradient = false }) {
  const base = 'rounded-2xl border p-6';
  const light = 'bg-white border-gray-200 shadow-sm';
  const dark = 'dark:bg-gray-800/60 dark:border-gray-700/60 dark:backdrop-blur-sm';
  const grad = gradient
    ? 'bg-gradient-to-br from-indigo-50 to-cyan-50 dark:from-indigo-950/40 dark:to-cyan-950/40'
    : `${light} ${dark}`;

  return (
    <div className={`${base} ${grad} ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, icon }) {
  return (
    <div className="mb-5">
      {icon && <div className="text-2xl mb-2">{icon}</div>}
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h2>
      {subtitle && <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{subtitle}</p>}
    </div>
  );
}
