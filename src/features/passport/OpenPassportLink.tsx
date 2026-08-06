"use client";

import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

type OpenPassportLinkProps = {
  token: string;
  children: ReactNode;
  className?: string;
  newTab?: boolean;
};

/** Opens the public passport in the visitor's current site locale. */
export function OpenPassportLink({
  token,
  children,
  className,
  newTab = false,
}: OpenPassportLinkProps) {
  return (
    <Link
      href={`/p/${token}`}
      className={className}
      {...(newTab ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {children}
    </Link>
  );
}
