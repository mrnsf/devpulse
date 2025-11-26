import React, { useState } from 'react';
import { runPlaygroundPrompt, checkRateLimit } from '../services/deepseekService';

export const ApiPlayground: React.FC = () => {
  const [prompt, setPrompt] = useState('Write a Python function to implement semantic search using sentence-transformers and FAISS.');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const rateCheck = checkRateLimit();
    if (!rateCheck.allowed) {
      setError(`Rate limited. Wait ${Math.ceil(rateCheck.waitTime / 1000)}s`);
      return;
    }

    setLoading(true);
    try {
      const result = await runPlaygroundPrompt(prompt);
      setResponse(result);
    } catch (err) {
      setError((err as Error).message);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-white mb-1">Terminal</h2>
        <p className="text-sm text-zinc-500">DeepSeek API · deepseek-chat</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[550px]">
        {/* Input */}
        <div className="flex flex-col bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Input</span>
            {error && <span className="text-xs text-red-400">{error}</span>}
          </div>
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col p-4">
            <textarea
              className="flex-1 bg-zinc-800/50 text-zinc-300 font-mono text-sm p-4 rounded-lg border border-zinc-700 focus:outline-none focus:border-zinc-600 resize-none mb-4 placeholder-zinc-600"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter your prompt..."
              spellCheck="false"
            />
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors ${
                loading
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  : 'bg-cyan-600 text-white hover:bg-cyan-500'
              }`}
            >
              {loading ? 'Running...' : 'Run'}
            </button>
          </form>
        </div>

        {/* Output */}
        <div className="flex flex-col bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
          <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Output</span>
            {response && (
              <button
                onClick={() => setResponse('')}
                className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex-1 p-4 overflow-auto">
            {response ? (
              <pre className="font-mono text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {response}
              </pre>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-zinc-600">
                <svg className="w-10 h-10 mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <p className="text-sm">Response will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
