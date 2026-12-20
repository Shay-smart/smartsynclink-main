"use client";

import { useEffect, useRef } from "react";

/**
 * A LottieFiles animation from /public/lottie. The player (lottie-web's light
 * SVG build) loads only when the box is near the screen, plays while it is
 * on screen and pauses when scrolled away. With reduced motion it renders a
 * single still frame instead.
 */
export function Lottie({
  src,
  label,
  className = "",
  /** Frame shown when motion is reduced. Defaults to the middle of the clip. */
  stillFrame,
  speed = 1,
}: {
  src: string;
  label: string;
  className?: string;
  stillFrame?: number;
  /** Playback rate: 1 is the file's own speed, below 1 is slower. */
  speed?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let disposed = false;
    let anim: import("lottie-web").AnimationItem | undefined;
    let visible = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = async () => {
      const [{ default: lottie }, data] = await Promise.all([
        import("lottie-web/build/player/lottie_light"),
        fetch(src).then((r) => r.json()),
      ]);
      if (disposed) return;
      anim = lottie.loadAnimation({
        container: el,
        renderer: "svg",
        loop: true,
        autoplay: false,
        animationData: data,
        rendererSettings: { preserveAspectRatio: "xMidYMid meet", progressiveLoad: true },
      });
      anim.setSpeed(speed);
      // With inline animationData, DOMLoaded can fire inside loadAnimation,
      // before a listener could be attached, so check isLoaded as well.
      const ready = () => {
        if (!anim) return;
        if (reduced) anim.goToAndStop(stillFrame ?? Math.floor(anim.totalFrames / 2), true);
        else if (visible) anim.play();
      };
      if (anim.isLoaded) ready();
      else anim.addEventListener("DOMLoaded", ready);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !anim) void start().catch(() => {});
        if (!anim || reduced) return;
        if (visible) anim.play();
        else anim.pause();
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(el);

    return () => {
      disposed = true;
      observer.disconnect();
      anim?.destroy();
    };
  }, [src, stillFrame, speed]);

  return <div ref={ref} role="img" aria-label={label} className={`[&_svg]:block ${className}`} />;
}
