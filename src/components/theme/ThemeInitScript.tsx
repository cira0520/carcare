import Script from "next/script";

/** Applies saved theme before paint — default is dark (current site look). */
export function ThemeInitScript() {
  return (
    <Script id="theme-init" strategy="beforeInteractive">
      {`(function(){try{var m=document.cookie.match(/(?:^|; )cc_theme=([^;]+)/);var t=m?decodeURIComponent(m[1]):'dark';document.documentElement.classList.toggle('dark',t==='dark');}catch(e){document.documentElement.classList.add('dark');}})();`}
    </Script>
  );
}
