import {
  Bot,
  LoaderCircle,
  Send,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { translations } from '../../i18n/translations';
import { buildAiTutorContext } from '../../utils/aiTutorContext';

export function AiTutorPanel({ language, structure, open, onClose, embedded = false }) {
  const t = translations.pt;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  if (!open) return null;

  const context = buildAiTutorContext(structure, language);
  const structureName = structure?.names?.[language] ?? structure?.names?.pt;

  const handleSend = async () => {
    const message = input.trim();
    if (!message || loading) return;
    if (!context) {
      setError(t.aiTutorSelectStructure);
      return;
    }

    setInput('');
    setError('');
    setLoading(true);
    setMessages((prev) => [...prev, { role: 'user', text: message }]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          context,
          history: messages,
        }),
      });
      if (response.status === 404) {
        throw new Error(t.aiTutorUnavailable);
      }
      const rawResponse = await response.text();
      let payload = {};
      if (rawResponse) {
        try {
          payload = JSON.parse(rawResponse);
        } catch {
          throw new Error(t.aiTutorRequestError);
        }
      }
      if (!response.ok) {
        throw new Error(payload?.error || t.aiTutorRequestError);
      }
      if (!payload.answer) {
        throw new Error(t.aiTutorRequestError);
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: payload.answer },
      ]);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t.aiTutorRequestError);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestion = (suggestion) => {
    setInput(suggestion);
    inputRef.current?.focus();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleSend();
  };

  const panel = (
    <section
      className={
        embedded
          ? 'flex h-full min-h-[260px] flex-col'
          : 'pointer-events-auto flex max-h-[calc(100dvh-9.5rem)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/96 shadow-2xl shadow-black/55 sm:max-h-[calc(100dvh-6rem)]'
      }
    >
        {embedded ? (
          <div className="flex items-center gap-2 border-b border-white/8 px-3.5 py-2">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <p className="truncate text-xs text-zinc-300">
              {structureName || t.aiTutorNoStructure}
            </p>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-3 border-b border-white/8 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-300/15 text-amber-300">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-white">{t.aiTutorTitle}</h2>
                <p className="truncate text-[10px] text-zinc-500">
                  {structureName || t.aiTutorNoStructure}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.aiTutorClose}
              className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/8 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="custom-scrollbar flex-1 overflow-y-auto px-3 py-3">
          {!structure ? (
            <p className="rounded-xl border border-amber-300/20 bg-amber-300/8 px-3 py-2 text-xs text-amber-100">
              {t.aiTutorSelectStructure}
            </p>
          ) : (
            <>
              {messages.length === 0 && (
                <div>
                  <p className="text-xs leading-relaxed text-zinc-300">
                    {t.aiTutorWelcome(structureName)}
                  </p>
                  <div className="mt-3 grid gap-2">
                    {t.aiTutorSuggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => handleSuggestion(suggestion)}
                        className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2 text-left text-[11px] text-zinc-300 transition hover:border-amber-300/30 hover:bg-amber-300/8"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-3 grid gap-2">
                {messages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.role === 'assistant' && (
                      <Bot className="mt-1 h-4 w-4 shrink-0 text-amber-300" />
                    )}
                    <p
                      className={`max-w-[88%] whitespace-pre-wrap rounded-xl px-3 py-2 text-xs leading-relaxed ${
                        message.role === 'user'
                          ? 'bg-amber-300 text-zinc-950'
                          : 'bg-white/[0.06] text-zinc-200'
                      }`}
                    >
                      {message.text}
                    </p>
                    {message.role === 'user' && (
                      <UserRound className="mt-1 h-4 w-4 shrink-0 text-zinc-500" />
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <LoaderCircle className="h-4 w-4 animate-spin text-amber-300" />
                    {t.aiTutorLoading}
                  </div>
                )}
              </div>
            </>
          )}

          {error && (
            <p className="mt-3 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}
        </div>

        <div className="border-t border-white/8 p-3">
          <form onSubmit={handleSubmit}>
            <label className="mb-1.5 block text-[10px] font-medium text-zinc-400">
              {t.aiTutorCustomQuestionLabel}
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-950/55 px-3 py-2 focus-within:border-amber-300/40">
              <input
                ref={inputRef}
                type="text"
                value={input}
                disabled={!structure || loading}
                onChange={(event) => setInput(event.target.value)}
                aria-label={t.aiTutorPlaceholder}
                placeholder={t.aiTutorPlaceholder}
                className="min-w-0 flex-1 bg-transparent text-base text-zinc-100 placeholder:text-zinc-500 focus:outline-none sm:text-xs"
              />
              <button
                type="submit"
                disabled={!structure || loading || input.trim().length === 0}
                aria-label={t.aiTutorSend}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-300 text-zinc-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
          <p className="mt-2 text-[9px] leading-relaxed text-zinc-600">
            {t.aiTutorDisclaimer}
          </p>
        </div>
    </section>
  );

  if (embedded) return panel;

  return (
    <aside className="pointer-events-none fixed inset-x-3 top-36 z-30 sm:inset-x-auto sm:right-4 sm:top-20 sm:w-[360px]">
      {panel}
    </aside>
  );
}
