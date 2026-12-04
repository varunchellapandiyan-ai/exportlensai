import { useTheme } from '../../contexts/ThemeContext.jsx';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/product': 'Product Intelligence',
  '/market': 'Market Assistant',
  '/checklist': 'Export Checklist',
  '/outreach': 'Buyer Outreach',
  '/settings': 'Settings',
};

export function Header({ onMenuToggle }) {
  const { dark, toggle } = useTheme();
  const { pathname } = useLocation();
  const title = PAGE_TITLES[pathname] || 'ExportLens AI';

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-4 px-4 md:px-6 py-3
      bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm
      border-b border-gray-200 dark:border-gray-800">

      {/* Mobile menu button */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
          aria-label="Open navigation"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <h1 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={toggle}
          className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={dark ? 'Light mode' : 'Dark mode'}
        >
          {dark ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  );
}
