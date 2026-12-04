import { useHealth } from '../hooks/useHealth.js';
import { Card, CardHeader } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Alert } from '../components/ui/Alert.jsx';

function CodeBlock({ children }) {
  return (
    <code className="block bg-gray-100 dark:bg-gray-900/70 rounded-lg p-3 text-xs font-mono text-gray-800 dark:text-gray-300 whitespace-pre overflow-x-auto">
      {children}
    </code>
  );
}

export default function Settings() {
  const { health, checking } = useHealth();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">⚙️ Settings & Configuration</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          ExportLens AI reads its configuration from <code className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-xs">backend/.env</code>.
          No keys are ever stored in the browser.
        </p>
      </div>

      {/* Status card */}
      <Card>
        <CardHeader title="Backend Status" icon="🔌" />
        {checking ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Checking…</p>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className={`h-3 w-3 rounded-full ${health?.status === 'ok' ? 'bg-emerald-500' : 'bg-red-500'}`} />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Backend: {health?.status === 'ok' ? 'Connected' : 'Not reachable'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className={`h-3 w-3 rounded-full ${health?.configured ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                AI Provider: {health?.configured
                  ? <>Configured <Badge variant="success">{health.model}</Badge></>
                  : 'Not configured'}
              </span>
            </div>
          </div>
        )}
      </Card>

      {!health?.configured && (
        <Alert type="warning" title="AI features are disabled">
          Set AI_API_KEY in backend/.env to enable product analysis, market research, checklists, and email generation.
        </Alert>
      )}

      {/* Configuration guide */}
      <Card>
        <CardHeader title="How to configure" icon="📋" />
        <div className="space-y-4 text-sm text-gray-700 dark:text-gray-300">
          <p>Copy <code className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-xs">backend/.env.example</code> to <code className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-xs">backend/.env</code> and fill in the values:</p>
          <CodeBlock>{`cp backend/.env.example backend/.env
# Then edit backend/.env`}</CodeBlock>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* OpenAI */}
        <Card>
          <div className="text-2xl mb-2">🤖</div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">OpenAI</h3>
          <CodeBlock>{`AI_PROVIDER=openai
AI_API_KEY=sk-...
AI_MODEL=gpt-4o-mini`}</CodeBlock>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Paid. Fast and reliable. gpt-4o-mini is cost-effective.</p>
        </Card>

        {/* Ollama */}
        <Card>
          <div className="text-2xl mb-2">🏠</div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">Ollama (Local, Free)</h3>
          <CodeBlock>{`AI_PROVIDER=ollama
AI_BASE_URL=http://127.0.0.1:11434/v1
AI_API_KEY=ollama
AI_MODEL=qwen2.5`}</CodeBlock>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Free. Runs on your machine. Requires Ollama installed.</p>
        </Card>

        {/* Groq */}
        <Card>
          <div className="text-2xl mb-2">⚡</div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-3">Groq (Free Tier)</h3>
          <CodeBlock>{`AI_PROVIDER=openai-compatible
AI_BASE_URL=https://api.groq.com/openai/v1
AI_API_KEY=gsk_...
AI_MODEL=llama-3.1-8b-instant`}</CodeBlock>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Free tier available. Very fast inference.</p>
        </Card>
      </div>

      {/* Environment variables reference */}
      <Card>
        <CardHeader title="All environment variables" icon="🔑" />
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-gray-700 dark:text-gray-300">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left pb-2 font-semibold text-gray-900 dark:text-white pr-4">Variable</th>
                <th className="text-left pb-2 font-semibold text-gray-900 dark:text-white pr-4">Required</th>
                <th className="text-left pb-2 font-semibold text-gray-900 dark:text-white pr-4">Default</th>
                <th className="text-left pb-2 font-semibold text-gray-900 dark:text-white">Description</th>
              </tr>
            </thead>
            <tbody className="space-y-1">
              {[
                ['PORT', 'No', '3001', 'Backend port'],
                ['ALLOWED_ORIGINS', 'No', 'localhost:5173', 'CORS allowed origins'],
                ['AI_PROVIDER', 'No', 'openai', 'Provider type'],
                ['AI_API_KEY', 'Yes*', '—', 'API key (*for AI features)'],
                ['AI_BASE_URL', 'No', 'OpenAI default', 'Override base URL'],
                ['AI_MODEL', 'No', 'gpt-4o-mini', 'Model name'],
                ['AI_MAX_TOKENS', 'No', '2048', 'Max response tokens'],
                ['RATE_LIMIT_MAX', 'No', '20', 'Requests per 15 min per IP'],
              ].map(([v, r, d, desc]) => (
                <tr key={v} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-2 pr-4 font-mono text-indigo-700 dark:text-indigo-300">{v}</td>
                  <td className="py-2 pr-4">{r}</td>
                  <td className="py-2 pr-4 text-gray-500">{d}</td>
                  <td className="py-2">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
