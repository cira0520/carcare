"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

type CopyPassportLinkProps = {
  url: string;
};

export function CopyPassportLink({ url }: CopyPassportLinkProps) {
  const t = useTranslations("passport");
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      className="rounded border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:border-steel/40"
    >
      {copied ? t("copied") : t("copyLink")}
    </button>
  );
}
