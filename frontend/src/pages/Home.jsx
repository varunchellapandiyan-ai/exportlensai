/**
 * Home page — landing / welcome screen.
 * Full implementation comes in Stage 5 (T-05-01).
 * This skeleton confirms routing and Tailwind are working.
 */
export default function Home() {
  return (
    <main className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        {/* Logo / wordmark */}
        <div className="inline-flex items-center gap-3 mb-8">
          <span className="text-4xl" role="img" aria-label="globe">🌐</span>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            Export<span className="text-[#f59e0b]">Lens</span> AI
          </h1>
        </div>

        <p className="text-lg text-slate-300 mb-4 leading-relaxed">
          Your AI-powered export readiness assistant for Indian artisans,
          small manufacturers, and first-time exporters.
        </p>

        <p className="text-sm text-slate-500 mb-10">
          Stage 0 scaffold — backend and frontend are running. Full UI arrives in Stage 5.
        </p>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-3 text-sm">
          {[
            '📦 Product Intelligence',
            '🌍 Market Assistant',
            '✅ Export Checklist',
            '✉️ Buyer Outreach',
          ].map((label) => (
            <span
              key={label}
              className="bg-[#1e293b] text-slate-300 border border-[#334155] rounded-full px-4 py-1.5"
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </main>
  );
}
