import { cookies } from "next/headers";
import {
  DISPLAY_CURRENCY_COOKIE,
  isCurrency,
} from "./currency";
import type { CurrencyCode } from "@/lib/db/schema/expenses";

export async function getDisplayCurrency(): Promise<CurrencyCode> {
  const cookieStore = await cookies();
  const value = cookieStore.get(DISPLAY_CURRENCY_COOKIE)?.value;
  return isCurrency(value) ? value : "EUR";
}
