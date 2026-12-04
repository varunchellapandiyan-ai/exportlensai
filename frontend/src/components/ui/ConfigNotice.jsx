export function ConfigNotice() {
  return (
    <div className="rounded-2xl border border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-950/30 p-5">
      <div className="flex items-start gap-3">
        <span className="text-2xl">⚙️</span>
        <div>
          <p className="font-semibold text-amber-800 dark:text-amber-300 text-sm">AI Provider Not Configured</p>
          <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
            To enable AI generation, set <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">AI_API_KEY</code> in <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">backend/.env</code>.
          </p>
          <div className="mt-3 text-xs text-amber-600 dark:text-amber-500 space-y-1">
            <p><strong>OpenAI:</strong> set <code>AI_API_KEY=sk-...</code></p>
            <p><strong>Ollama (local, free):</strong> set <code>AI_BASE_URL=http://127.0.0.1:11434/v1</code>, <code>AI_API_KEY=ollama</code>, <code>AI_MODEL=qwen2.5</code></p>
            <p><strong>Groq (free tier):</strong> set <code>AI_BASE_URL=https://api.groq.com/openai/v1</code>, <code>AI_API_KEY=gsk_...</code></p>
          </div>
        </div>
      </div>
    </div>
  );
}
