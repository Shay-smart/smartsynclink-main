import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import { ChatWidget } from "@/components/chat-widget";
import { DemoModal } from "@/components/demo-modal";
import { Calendar } from "@/components/sections/calendar";
import { PointerFill } from "@/components/pointer-fill";
import { StageScale } from "@/components/stage-scale";
import { getHomeContent } from "@/lib/content";
import { SITE_URL } from "@/lib/site-url";

// Inter variable: opsz 14→32, wght 100→900 (verified from the fvar table).
// opsz 32 IS the Display cut. globals.css pins the axis there for every
// element, so small text gets Display too — not just headings.
const inter = localFont({
  src: "../fonts/InterVariable.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
  style: "normal",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "SmartSyncLink — Never Lose Another Lead Again",
  description:
    "AI answers calls, replies to messages, books appointments, and follows up automatically so your business closes more customers without hiring more staff.",
  other: {
    'facebook-domain-verification': 'kssgurfudqyqy0mt2vq0wctotfxy5d',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // mounted here rather than per page, so a #demo link works from anywhere
  const { demo, calendar } = await getHomeContent();

  return (
    <html lang="en">
      <body>
        {/* The first-paint curtain (components/loader.tsx) is retired: it held the
            whole page under a full-screen cover for 1.5-3.5 s, which was most of
            the mobile LCP and Speed Index. The page now paints straight away. */}
        {children}
        <DemoModal data={demo} />
        <Calendar data={calendar} />
        <PointerFill />
        <StageScale />
        <ChatWidget />

        <Script id="fb-pixel" strategy="afterInteractive">
          {`
            !function(f,b){if(f.fbq)return;var n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];
            var ev=['scroll','wheel','pointerdown','touchstart','keydown','mousemove'];
            var go=function(){if(f.__fbLoaded)return;f.__fbLoaded=1;
            ev.forEach(function(e){b.removeEventListener(e,go,true)});
            var t=b.createElement('script');t.async=!0;
            t.src='https://connect.facebook.net/en_US/fbevents.js';b.head.appendChild(t)};
            ev.forEach(function(e){b.addEventListener(e,go,{capture:true,passive:true})})
            }(window,document);
            fbq('init', '1063158049442681');
            fbq('track', 'PageView');
          `}
        </Script>
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element -- Meta's own
              tracking pixel: it has to be this exact request, so it must not
              be routed through the image optimiser */}
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1063158049442681&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
      </body>
    </html>
  );
}
