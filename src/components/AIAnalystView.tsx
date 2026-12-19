import React, { useMemo, useRef, useState } from 'react';
import { Send, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AnalystMessage } from '../types';
import { buildAnalystSnapshot, formatMoney } from '../utils/analytics';
import { MarkdownText } from './MarkdownText';
import { PageHeader } from './shared';

const SUGGESTIONS = [
  'Which branches have the weakest margins right now and why?',
  'Summarize all pending and overdue royalty invoices with totals.',
  'Which inventory items need immediate restocking across the network?',
  'Which franchise agreements are due for renewal in the next 120 days?',
];

export function AIAnalystView() {
  const { state, region, timeRange } = useApp();
  const [messages, setMessages] = useState<AnalystMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const snapshot = useMemo(
    () => buildAnalystSnapshot(state, region, timeRange),
    [state, region, timeRange]
  );

  const sendQuestion = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    const userMsg: AnalystMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/analyst', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          context: snapshot,
          history: nextHistory
            .filter((m) => !m.error)
            .slice(-6)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.answer) {
        throw new Error(data.error || `Request failed (${response.status}).`);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI Analyst.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: msg,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
      window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 40);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Analyst"
        description={`Grounded in live ${timeRange} data · ${snapshot.totals.activeBranches} branches · ${snapshot.totals.lowStockItems} low-stock alerts · ${snapshot.totals.renewalsDue} renewals due`}
        actions={
          messages.length > 0 ? (
            <button
              onClick={() => setMessages([])}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#52525B] hover:bg-[#F4F4F5]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              New Thread
            </button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Main Conversation */}
        <section className="xl:col-span-8 flex flex-col rounded-lg border border-[#E4E4E7] bg-white min-h-[540px] max-h-[70vh] overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center py-8">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F3F0FC] text-[#7655D9]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-[#18181B]">Ask about your franchise network</h3>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-[#71717A]">
                  Every answer uses your live branch sales, operating margins, pending royalties, stock levels, and agreement dates.
                </p>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-xl text-left">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => sendQuestion(s)}
                      className="rounded-md border border-[#E4E4E7] bg-[#FAFAF9] px-3.5 py-2.5 text-xs text-[#3F3F46] transition-colors hover:border-[#DDD6FE] hover:bg-[#F3F0FC] hover:text-[#18181B]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-4 py-3 text-[13px] leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#18181B] text-white'
                        : m.error
                        ? 'border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                        : 'border border-[#E4E4E7] bg-[#FAFAF9] text-[#18181B]'
                    }`}
                  >
                    {m.error && (
                      <div className="mb-1 flex items-center gap-1.5 text-xs font-medium">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Analyst Error</span>
                      </div>
                    )}
                    {m.role === 'user' || m.error ? (
                      <div className="whitespace-pre-wrap">{m.content}</div>
                    ) : (
                      <MarkdownText content={m.content} />
                    )}
                    <p className={`mt-1.5 text-[10px] ${m.role === 'user' ? 'text-white/60' : 'text-[#A1A1AA]'}`}>
                      {m.timestamp}
                    </p>
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] px-4 py-3 text-xs text-[#71717A]">
                  Analyzing live franchise records…
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex items-center gap-2 border-t border-[#E4E4E7] bg-[#FAFAF9] p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder="Ask about branch margins, royalties, stock, or renewals…"
              className="flex-1 rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#7655D9] px-4 py-2 text-xs font-medium text-white hover:bg-[#6445C4] disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              Ask
            </button>
          </form>
        </section>

        {/* Grounded Data Context Summary */}
        <aside className="xl:col-span-4 rounded-lg border border-[#E4E4E7] bg-white p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">Connected Context</h3>
            <p className="mt-0.5 text-xs text-[#71717A]">Live snapshot sent with each prompt</p>
          </div>
          <dl className="divide-y divide-[#F4F4F5] text-xs">
            {[
              ['Active Branches', String(snapshot.totals.activeBranches)],
              ['Total Revenue', formatMoney(snapshot.totals.totalRevenue, state.settings.currency, { compact: true })],
              ['Total EBITDA', formatMoney(snapshot.totals.totalEbitda, state.settings.currency, { compact: true })],
              ['Pending Royalties', formatMoney(snapshot.totals.pendingRoyalties, state.settings.currency, { compact: true })],
              ['Low-Stock SKUs', String(snapshot.totals.lowStockItems)],
              ['Renewals Due', String(snapshot.totals.renewalsDue)],
            ].map(([label, val]) => (
              <div key={label} className="flex items-center justify-between py-2.5">
                <dt className="text-[#71717A]">{label}</dt>
                <dd className="font-mono font-medium text-[#18181B] tabular-nums">{val}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  );
}
