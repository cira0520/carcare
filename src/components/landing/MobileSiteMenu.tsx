"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link } from "@/i18n/navigation";

type Item = {
  href: string;
  label: string;
  external?: boolean;
};

type MobileSiteMenuProps = {
  items: Item[];
  signInLabel: string;
  getStartedLabel: string;
  demoLabel: string;
};

export function MobileSiteMenu({
  items,
  signInLabel,
  getStartedLabel,
  demoLabel,
}: MobileSiteMenuProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
      </button>

      {open ? (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-x-0 top-0 border-b border-white/10 bg-[#070a10]/98 px-4 pb-6 pt-[4.25rem] shadow-2xl">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {items.map((item) =>
                item.external ? (
                  <a
                    key={item.href}
                    href={item.href}
                    className="rounded-xl px-3 py-3.5 text-base font-medium text-white/90"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-xl px-3 py-3.5 text-base font-medium text-white/90"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </nav>
            <div className="mt-4 grid gap-2 border-t border-white/10 pt-4">
              <Link
                href="/demo"
                className="btn-ghost justify-center border-white/15 py-3 text-white"
                onClick={() => setOpen(false)}
              >
                {demoLabel}
              </Link>
              <Link
                href="/login"
                className="btn-ghost justify-center border-white/15 py-3 text-white"
                onClick={() => setOpen(false)}
              >
                {signInLabel}
              </Link>
              <Link
                href="/register"
                className="btn-primary justify-center py-3"
                onClick={() => setOpen(false)}
              >
                {getStartedLabel}
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
