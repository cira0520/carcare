import type { ReactNode } from "react";

export default function WorkshopTemplate({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
