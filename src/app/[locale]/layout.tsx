import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { Outfit, Source_Sans_3 } from "next/font/google";
import { UmamiAnalytics } from "@/components/analytics/UmamiAnalytics";
import { ThemeInitScript } from "@/components/theme/ThemeInitScript";
import { routing } from "@/i18n/routing";
import { getTheme } from "@/lib/theme/get-theme";

const outfit = Outfit({
  subsets: ["latin", "latin-ext"],
  variable: "--font-display",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ),
  applicationName: "CarCare Digital",
  authors: [{ name: "CarCare Digital" }],
  creator: "CarCare Digital",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/favicon.svg" }],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const [messages, theme] = await Promise.all([getMessages(), getTheme()]);

  return (
    <html
      lang={locale}
      className={`${outfit.variable} ${sourceSans.variable}${theme === "dark" ? " dark" : ""}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased leading-relaxed">
        <ThemeInitScript />
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
        <UmamiAnalytics />
      </body>
    </html>
  );
}
