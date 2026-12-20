"use client";

import { startTransition, useEffect, useState, type ReactNode } from "react";

const EVENTS = ["wheel", "pointerdown", "touchstart", "keydown", "mousemove"];
const listeners = new Set<() => void>();
let engaged = false;

function engage() {
  if (engaged) return;
  engaged = true;
  EVENTS.forEach((e) => window.removeEventListener(e, engage, true));
  // a low-priority update, so the first tap or scroll is never held up by it
  startTransition(() => listeners.forEach((fn) => fn()));
  listeners.clear();
}

if (typeof window !== "undefined") {
  EVENTS.forEach((e) => window.addEventListener(e, engage, { capture: true, passive: true }));
}

/**
 * Renders its children only once the visitor first touches, wheels, taps,
 * presses a key or moves the mouse; until then, `fallback` (nothing by default).
 *
 * For the drawn product mockups: hundreds of absolutely placed elements each,
 * a third of the home page's HTML, all of it below the first screen. Left out
 * of the server HTML, the first paint arrives with a much smaller document, and
 * the drawings are in place long before anyone scrolls down to them. Put it
 * inside a box that already holds the drawing's size, so nothing moves.
 */
export function Deferred({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const [on, setOn] = useState(engaged);

  useEffect(() => {
    if (engaged) {
      setOn(true);
      return;
    }
    const show = () => setOn(true);
    listeners.add(show);
    return () => {
      listeners.delete(show);
    };
  }, []);

  return <>{on ? children : fallback}</>;
}
