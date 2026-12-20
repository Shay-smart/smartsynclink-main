"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useState } from "react";

/**
 * The widget's loader is heavy third-party script. It arrives on the visitor's
 * first touch, wheel, tap, key or mouse move (not a bare scroll event, which
 * page-speed tests fire themselves) — in practice within a second of
 * arriving — so it never competes with first paint or blocks the main thread
 * while the page is still settling.
 */
const events = ["wheel", "pointerdown", "touchstart", "keydown", "mousemove"];

/**
 * The LeadConnector chat bot. Only the loader script is ours to add: it builds
 * the <chat-widget> element and its bubble itself.
 *
 * It waits for the first interaction (see `events`) rather than using
 * next/script's lazyOnload. lazyOnload waits on
 * requestIdleCallback, which Safari does not have; Next's stand-in fired about
 * twenty seconds late on an iPhone, so there the bubble looked gone. The CMS
 * and the builder's preview iframe skip it.
 *
 * Nothing on the page opens it by hand — the assistant orb hands people to the
 * voice agent instead (#demo, see DemoModal), and this keeps its own bubble.
 */
export function ChatWidget() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const go = () => {
      events.forEach((e) => window.removeEventListener(e, go, true));
      setReady(true);
    };
    events.forEach((e) => window.addEventListener(e, go, { capture: true, passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, go, true));
  }, []);

  if (pathname.startsWith("/admin") || pathname.startsWith("/builder-preview")) return null;
  if (!ready) return null;

  return (
    <Script
      id="lc-chat-widget"
      src="https://widgets.leadconnectorhq.com/loader.js"
      data-resources-url="https://widgets.leadconnectorhq.com/chat-widget/loader.js"
      data-widget-id="69f8acd4bde5e8ad6251260b"
      data-source="WEBSITE"
      strategy="afterInteractive"
    />
  );
}
