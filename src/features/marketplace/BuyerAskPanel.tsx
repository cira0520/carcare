"use client";

import { useState } from "react";

type Props = {
  slug: string;
  locale: string;
  placeholders: string[];
  askLabel: string;
  thinkingLabel: string;
  errorLabel?: string;
};

export function BuyerAskPanel({
  slug,
  locale,
  placeholders,
  askLabel,
  thinkingLabel,
  errorLabel = "Error",
}: Props) {
  const [question, setQuestion] = useState(placeholders[0] || "");
  const [answer, setAnswer] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(q?: string) {
    const next = (q ?? question).trim();
    if (!next || pending) return;
    setPending(true);
    setError(null);
    setAnswer(null);
    try {
      const res = await fetch(`/api/v1/marketplace/listings/${slug}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: next, locale }),
      });
      const json = (await res.json()) as {
        data?: { answer?: string };
        message?: string;
        title?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(json.message || json.title || errorLabel);
        return;
      }
      setAnswer(json.data?.answer || "");
    } catch {
      setError(errorLabel);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {placeholders.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              setQuestion(p);
              void submit(p);
            }}
            className="rounded-full border border-white/15 px-3 py-1 text-xs text-zinc-300 hover:border-sky-400/50 hover:text-white"
          >
            {p}
          </button>
        ))}
      </div>
      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        rows={3}
        className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
      />
      <button
        type="button"
        disabled={pending}
        onClick={() => void submit()}
        className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60"
      >
        {pending ? thinkingLabel : askLabel}
      </button>
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      {answer ? (
        <div className="prose prose-invert max-w-none whitespace-pre-wrap text-sm text-zinc-200">
          {answer}
        </div>
      ) : null}
    </div>
  );
}
