"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Story } from "@/lib/stage-intro";
import { useGsap } from "@/lib/use-gsap";
import { ChatContext, TypedContext, useChatCycle } from "./live-suite";
import { STATIC_CHAT, type ChatState } from "./suite-mockup";

const WAITING_FOR_LEAD: ChatState = { ...STATIC_CHAT, active: 1, leadPending: true };

/** Shows a new inquiry arriving on both Suite screens before the live chat takes over. */
export function StageMotion({
  children,
  className,
  style,
  label,
  intro = false,
  story = "medspa",
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  label: string;
  intro?: boolean;
  story?: Story;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [lead, setLead] = useState<"static" | "waiting" | "arrived">("static");
  const { chat, typed } = useChatCycle(ref, story, !intro || lead === "arrived");
  const displayedChat = lead === "waiting" ? WAITING_FOR_LEAD : intro && lead === "static" ? STATIC_CHAT : chat;

  useGsap(ref, (gsap, el) => {
    const select = gsap.utils.selector(el);
    const board = select('[data-sa="board"]');
    const phone = select('[data-sa="phone"]');
    const floatingPhone = select('[data-sa="float"]');
    const rows = select('[data-a="row"]');
    const phoneRows = select('[data-a="prow"]');
    const timeline = gsap.timeline({ defaults: { ease: "power3.out" }, paused: true });

    timeline.from(board, { y: 60, autoAlpha: 0, duration: 0.9 }, 0)
      .from(phone, { y: 130, rotate: 4, autoAlpha: 0, duration: 0.95, ease: "back.out(1.2)" }, 0.16);

    if (intro) {
      setLead("waiting");
      const desktopAlert = select('[data-sa="board"] [data-a="alert"]');
      const phoneAlert = select('[data-sa="phone"] [data-a="alert"]');
      const arrival = 3.15;

      timeline.fromTo(desktopAlert, { y: -30, scale: 0.92, autoAlpha: 0 },
        { y: 0, scale: 1, autoAlpha: 1, duration: 0.38 }, 1.04)
        .fromTo(phoneAlert, { y: -72, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.4, ease: "back.out(1.25)" }, 1.24)
        .to(floatingPhone, { rotate: 1.1, duration: 0.12, yoyo: true, repeat: 1 }, 1.24)
        .to(desktopAlert, { x: -290, y: 62, scale: 0.6, autoAlpha: 0, duration: 0.42, ease: "power2.in" }, arrival - 0.24)
        .to(phoneAlert, { y: 55, scale: 0.88, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, arrival - 0.16)
        .add(() => setLead("arrived"), arrival)
        .fromTo([rows[0], phoneRows[0]], { backgroundColor: "#cddfff" },
          { backgroundColor: "#cddfff00", duration: 0.9, immediateRender: false }, arrival + 0.22);
    } else {
      timeline.from(rows, { x: -24, autoAlpha: 0, duration: 0.5, stagger: 0.07 }, 0.45)
        .from(phoneRows, { y: 18, autoAlpha: 0, duration: 0.45, stagger: 0.08 }, 0.68);
    }

    timeline.to(floatingPhone, { y: -14, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.2) return;
      timeline.play();
      observer.disconnect();
    }, { threshold: 0.2 });
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (intro) setLead("static");
    };
  });

  return (
    <div ref={ref} role="img" aria-label={label} className={className} style={style}>
      <ChatContext.Provider value={displayedChat}>
        <TypedContext.Provider value={typed}>{children}</TypedContext.Provider>
      </ChatContext.Provider>
    </div>
  );
}
