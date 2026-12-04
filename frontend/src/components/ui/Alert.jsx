export function Alert({ type = 'error', title, children, onDismiss }) {
  const styles = {
    error: {
      wrap: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/50',
      icon: '❌',
      title: 'text-red-800 dark:text-red-300',
      body: 'text-red-700 dark:text-red-400',
    },
    warning: {
      wrap: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/50',
      icon: '⚠️',
      title: 'text-amber-800 dark:text-amber-300',
      body: 'text-amber-700 dark:text-amber-400',
    },
    info: {
      wrap: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/50',
      icon: 'ℹ️',
      title: 'text-blue-800 dark:text-blue-300',
      body: 'text-blue-700 dark:text-blue-400',
    },
    success: {
      wrap: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/50',
      icon: '✅',
      title: 'text-emerald-800 dark:text-emerald-300',
      body: 'text-emerald-700 dark:text-emerald-400',
    },
  };

  const s = styles[type];

  return (
    <div className={`rounded-xl border p-4 ${s.wrap}`} role="alert">
      <div className="flex items-start gap-3">
        <span className="text-lg flex-shrink-0 mt-0.5">{s.icon}</span>
        <div className="flex-1 min-w-0">
          {title && <p className={`font-semibold text-sm ${s.title}`}>{title}</p>}
          {children && <p className={`text-sm mt-0.5 ${s.body}`}>{children}</p>}
        </div>
        {onDismiss && (
          <button onClick={onDismiss} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 flex-shrink-0">
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
