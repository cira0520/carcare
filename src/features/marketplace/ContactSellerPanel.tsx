"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export function ContactSellerPanel({
  slug,
  sellerUserId,
  currentUserId,
}: {
  slug: string;
  sellerUserId: string;
  currentUserId: string | null;
}) {
  const t = useTranslations("marketplace");
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (!currentUserId) {
    return (
      <p className="text-sm text-zinc-400">{t("messages.signInToContact")}</p>
    );
  }
  if (currentUserId === sellerUserId) {
    return null;
  }

  async function submit() {
    const text = body.trim();
    if (!text || pending) return;
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/marketplace/listings/${slug}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: text }),
      });
      const json = (await res.json()) as {
        error?: string;
        message?: string;
        title?: string;
      };
      if (!res.ok) {
        setError(json.message || json.title || t("messages.sendFailed"));
        return;
      }
      setSent(true);
      setBody("");
    } catch {
      setError(t("messages.sendFailed"));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold tracking-wide text-zinc-400 uppercase">
        {t("messages.contactSeller")}
      </h2>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={3}
        maxLength={2000}
        placeholder={t("messages.placeholder")}
        className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
      />
      <button
        type="button"
        disabled={pending || !body.trim()}
        onClick={() => void submit()}
        className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60"
      >
        {pending ? t("messages.sending") : t("messages.send")}
      </button>
      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      {sent ? <p className="text-sm text-emerald-400">{t("messages.sent")}</p> : null}
    </div>
  );
}
