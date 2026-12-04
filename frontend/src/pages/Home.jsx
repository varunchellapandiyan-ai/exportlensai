import { Link } from 'react-router-dom';
import { useHealth } from '../hooks/useHealth.js';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';

const FEATURES = [
  {
    to: '/product',
    icon: '📦',
    title: 'Product Intelligence',
    description: 'Generate professional international product descriptions, highlights, and positioning strategy.',
    badge: 'AI-Powered',
    badgeVariant: 'primary',
    color: 'from-indigo-500/10 to-purple-500/10',
    border: 'border-indigo-200 dark:border-indigo-800/50',
  },
  {
    to: '/market',
    icon: '🌍',
    title: 'Market Assistant',
    description: 'Get exploratory market briefs for target countries covering opportunities, segments, and challenges.',
    badge: 'AI-Powered',
    badgeVariant: 'primary',
    color: 'from-cyan-500/10 to-blue-500/10',
    border: 'border-cyan-200 dark:border-cyan-800/50',
  },
  {
    to: '/checklist',
    icon: '✅',
    title: 'Export Checklist',
    description: 'Get a step-by-step export preparation checklist tailored to your product and destination country.',
    badge: 'AI + Official Links',
    badgeVariant: 'success',
    color: 'from-emerald-500/10 to-teal-500/10',
    border: 'border-emerald-200 dark:border-emerald-800/50',
  },
  {
    to: '/outreach',
    icon: '✉️',
    title: 'Buyer Outreach',
    description: 'Generate personalized cold-outreach emails to international buyers in seconds.',
    badge: 'AI-Powered',
    badgeVariant: 'primary',
    color: 'from-amber-500/10 to-orange-500/10',
    border: 'border-amber-200 dark:border-amber-800/50',
  },
];

export default function Home() {
  const { health, checking } = useHealth();
  const configured = health?.configured;

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-600 to-cyan-600 p-8 text-white">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-3 py-1 text-sm mb-4">
            <span>🌐</span>
            <span>Kiroween 2026 Hackathon</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Export<span className="text-yellow-300">Lens</span> AI
          </h1>
          <p className="text-indigo-100 text-lg mb-1">From Local Products to Global Markets</p>
          <p className="text-indigo-200 text-sm max-w-xl">
            AI-powered export readiness for Indian artisans, small manufacturers, and first-time exporters.
            Prepare your products, understand markets, and connect with international buyers.
          </p>

          {!checking && (
            <div className="mt-4 inline-flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5 text-sm">
              <span className={`h-2 w-2 rounded-full ${configured ? 'bg-green-400' : 'bg-amber-400'}`} />
              {configured
                ? `AI ready · ${health?.model || 'model configured'}`
                : 'AI not configured — check Settings'}
            </div>
          )}
        </div>
        {/* Decorative background blobs */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 right-16 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
      </div>

      {/* Feature cards */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Your Export Toolkit</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FEATURES.map((f) => (
            <Link key={f.to} to={f.to} className="group">
              <div className={`h-full rounded-2xl border ${f.border} bg-gradient-to-br ${f.color} p-5 hover:shadow-md transition-all`}>
                <div className="flex items-start justify-between mb-3">
                  <span className="text-2xl">{f.icon}</span>
                  <Badge variant={f.badgeVariant}>{f.badge}</Badge>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {f.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{f.description}</p>
                <div className="mt-3 text-sm font-medium text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                  Get started <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* How it works */}
      <Card>
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">How ExportLens AI works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { step: '1', title: 'Describe your product', desc: 'Enter details about what you make — materials, category, and target market.' },
            { step: '2', title: 'Get AI-powered insights', desc: 'Receive market research, checklist tasks, product descriptions, and buyer emails.' },
            { step: '3', title: 'Take action', desc: 'Use generated content directly in export catalogues, buyer communications, and applications.' },
          ].map((s) => (
            <div key={s.step} className="flex gap-3">
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-sm font-bold flex items-center justify-center">
                {s.step}
              </div>
              <div>
                <p className="font-medium text-sm text-gray-900 dark:text-white">{s.title}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Disclaimer */}
      <p className="text-xs text-gray-400 dark:text-gray-600 text-center">
        ExportLens AI generates content for informational and exploratory purposes. All AI output should be independently verified before making business or legal decisions.
      </p>
    </div>
  );
}
