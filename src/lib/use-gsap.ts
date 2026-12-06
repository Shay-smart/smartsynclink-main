"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, type RefObject } from "react";

gsap.registerPlugin(ScrollTrigger);
// ScrollTrigger re-measures the whole page on the window "load" event by
// default. Nothing is set up by then (setups wait for the first interaction and
// end with their own refresh), so that pass is pure layout work while the page
// is settling. Keep the other triggers.
if (typeof window !== "undefined") {
  ScrollTrigger.config({ autoRefreshEvents: "visibilitychange,DOMContentLoaded,resize" });
}

/**
 * Scoped GSAP setup for one element.
 *
 * Everything `setup` creates is reverted on unmount (matchMedia owns the
 * context), and the whole block is skipped when the visitor has asked for
 * reduced motion — so the markup must be readable with no animation applied.
 * That means: animate *in* with `.from()`, never leave elements hidden by CSS.
 */
/**
 * Setups wait in one queue and run in small batches when the browser is idle,
 * not inside React's hydration commit. There are 50-odd animated blocks on the
 * home page; set up there, each one (and each ScrollTrigger.refresh() after it)
 * forced a layout of the whole page, which made one multi-second task that froze
 * the phone. Each batch reads every element's position in one pass first (one
 * layout), then runs the setups, and a single refresh follows the last batch.
 */
type Job = { el: Element; run: (inView: boolean) => void; cancelled: boolean };
const queue: Job[] = [];
let pending = false;
let refreshTimer = 0;

const idle = (cb: () => void) =>
  typeof window.requestIdleCallback === "function"
    ? window.requestIdleCallback(cb, { timeout: 1200 })
    : window.setTimeout(cb, 40);

function drain() {
  const started = performance.now();
  const batch: Job[] = [];
  while (queue.length && batch.length < 8) {
    const job = queue.shift()!;
    if (!job.cancelled) batch.push(job);
  }
  // all reads first, then all writes: one layout for the whole batch
  const vh = window.innerHeight;
  const inView = batch.map((job) => {
    const r = job.el.getBoundingClientRect();
    return r.top < vh && r.bottom > 0;
  });
  batch.forEach((job, i) => job.run(inView[i]));

  if (queue.length) {
    // keep each task short; if this batch ran long, give the frame back first
    if (performance.now() - started > 40) window.setTimeout(() => idle(drain), 0);
    else idle(drain);
    return;
  }
  pending = false;
  // fonts and images land after layout, which moves every trigger point
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
}

/**
 * Nothing is set up until the visitor first touches, wheels, taps, presses a
 * key or moves the mouse. The entrances only matter once someone scrolls,
 * and every setup batch is layout work; run while the page is still settling,
 * it is what the mobile page-speed test counts against the Speed Index.
 */
let engaged = false;
const ENGAGE = ["wheel", "pointerdown", "touchstart", "keydown", "mousemove"];
function engage() {
  if (engaged) return;
  engaged = true;
  ENGAGE.forEach((e) => window.removeEventListener(e, engage, true));
  if (queue.length && !pending) {
    pending = true;
    idle(drain);
  }
}
if (typeof window !== "undefined") {
  ENGAGE.forEach((e) => window.addEventListener(e, engage, { capture: true, passive: true }));
}

function enqueue(job: Job) {
  queue.push(job);
  if (engaged && !pending) {
    pending = true;
    idle(drain);
  }
}

export function useGsap<T extends Element>(
  ref: RefObject<T | null>,
  /**
   * May return a cleanup, for anything it starts that GSAP does not own (an observer, say).
   * `inView`: the element was already on screen when its turn came, so an entrance would
   * hide something the visitor can already see.
   */
  setup: (g: typeof gsap, el: T, inView: boolean) => void | (() => void),
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let mm: gsap.MatchMedia | null = null;
    const job: Job = {
      el,
      cancelled: false,
      run: (inView) => {
        mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", (context) => {
      const cleanup = setup(gsap, el, inView);

      // Endless idle loops (repeat: -1) change something every frame, and on a
      // page this long every frame re-layerizes all of it — even when the loop
      // is off screen. Hold them while their element is out of view; the
      // attribute does the same for CSS keyframe loops inside it (globals.css).
      const held: gsap.core.Animation[] = [];
      const io = new IntersectionObserver(([entry]) => {
        el.toggleAttribute("data-offscreen", !entry.isIntersecting);
        if (entry.isIntersecting) {
          held.splice(0).forEach((a) => a.resume());
          return;
        }
        for (const a of context.data as gsap.core.Animation[]) {
          // repeat: -1 is stored as a 1e10 total duration, and it propagates to a parent timeline
          if (typeof a.totalDuration === "function" && a.totalDuration() >= 1e10 && !a.paused()) held.push(a.pause());
        }
      });
      io.observe(el);
      return () => {
        io.disconnect();
        el.removeAttribute("data-offscreen");
        cleanup?.();
      };
        });
      },
    };
    enqueue(job);

    return () => {
      job.cancelled = true;
      mm?.revert();
    };
    // setup is defined inline at the call site; re-running on every render
    // would restart the timeline, so mount-only is deliberate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}
