import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Inter_Tight, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import Cursor from "@/components/Cursor";
import Header from "@/components/Header";
import Reveals from "@/components/Reveals";
import SmoothScroll from "@/components/SmoothScroll";
import { siteUrl } from "@/lib/content";
import "./globals.css";
import "./styles/chrome.css";
import "./styles/work.css";
import "./styles/case.css";
import "./styles/chart.css";
import "./styles/world.css";

const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
// Small labels only, so it can wait until the page is up.
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", preload: false });

const title = "Omar Ashraf | AI & Automation Engineer";
const description =
  "AI and automation engineer in Cairo. Workflow automation, forecasting, document tools and animated websites.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  authors: [{ name: "Omar Ashraf" }],
  creator: "Omar Ashraf",
  openGraph: { type: "website", locale: "en_US", title, description, siteName: "Omar Ashraf" },
  twitter: { card: "summary_large_image", title, description },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0e0b10" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Before first paint: skip the opening titles for anyone who already saw them in this tab. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("intro-seen")==="1"||location.hash)document.documentElement.classList.add("intro-seen")}catch(e){}`,
          }}
        />
      </head>
      <body>
        <noscript>
          <style>{`.preloader{display:none!important}.js-hide{visibility:visible!important}`}</style>
        </noscript>
        <SmoothScroll />
        <Cursor />
        <Header />
        {children}
        <Reveals />
        {/* Visit counts (Vercel Web Analytics, no cookies). Only on Vercel, where /_vercel/insights exists;
            locally and in CI the script would 404. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
