import type { Metadata, Viewport } from "next";
import "@fontsource/stix-two-text/400.css";
import "@fontsource/stix-two-text/600.css";
import "@fontsource-variable/golos-text/index.css";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: { default: "Olympiad Compass", template: "%s | Olympiad Compass" },
  description: "Find the olympiads you can really enter in 13 subjects, see why each one fits, and build a study plan. In English, Russian and Uzbek.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1526" },
  ],
};

/** Runs before the first paint, so dark mode never flashes white. */
const themeScript = `(function(){var d=document.documentElement,t=null,l=null;try{t=localStorage.getItem("olympiad-compass:theme");l=localStorage.getItem("olympiad-compass:lang")}catch(e){}d.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");if(!l){var n=(navigator.languages||[navigator.language||""]).map(function(x){return String(x).slice(0,2).toLowerCase()});for(var i=0;i<n.length;i++){if(n[i]==="ru"||n[i]==="uz"||n[i]==="en"){l=n[i];break}}}if(l==="ru"||l==="uz"){d.lang=l;d.classList.add("lang-pending");setTimeout(function(){d.classList.remove("lang-pending")},1500)}var seen=null,acct=null;try{seen=sessionStorage.getItem("olympiad-compass:splash")}catch(e){}if(!seen&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("splash-on");setTimeout(function(){d.classList.remove("splash-on")},6000)}try{var raw=localStorage.getItem("olympiad-compass:v3")||localStorage.getItem("olympiad-compass:v2");acct=raw&&JSON.parse(raw).profile}catch(e){}if(!acct)d.classList.add("no-account")})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
