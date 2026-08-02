import { cookies } from "next/headers";
import {
  THEME_COOKIE,
  isTheme,
  type Theme,
} from "./cookies";

export async function getTheme(): Promise<Theme> {
  const cookieStore = await cookies();
  const value = cookieStore.get(THEME_COOKIE)?.value;
  return isTheme(value) ? value : "light";
}
