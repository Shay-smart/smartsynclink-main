"use client";

import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { STORIES, type Story } from "@/lib/stage-intro";
import { BOARD, PHONE, repliesFor, STATIC_CHAT, SuiteDashboard, SuitePhone, SuitePhoneChat } from "./suite-mockup";

const STEPS = [
  {
    label: "Lead arrives",
    title: "Bring the inquiry into one inbox",
    text: "Calls, texts, social messages and forms appear as conversations your team can work through together.",
  },
  {
    label: "AI responds",
    title: "Reply with the contact details in view",
    text: "Your AI can respond inside the conversation. The team can see the reply and the lead’s details alongside it.",
  },
  {
    label: "Work on mobile",
    title: "Pick up the same thread from your phone",
    text: "Open the mobile app to see what the lead asked and what was sent, with the conversation already in place.",
  },
] as const;

function Screen({ width, height, className, children }: { width: number; height: number; className: string; children: ReactNode }) {
  return (
    <div aria-hidden="true" className={`suite-stage relative ${className}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <div className="suite-board" style={{ width, height, "--stage-w": `${width}px` } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}

export function SuiteWalkthrough({ story = "medspa" }: { story?: Story }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const id = useId();
  const current = STEPS[step];
  const { visitor } = STORIES[story];
  const hasReply = step > 0;
  const chat = hasReply ? { ...STATIC_CHAT, phase: "sent" as const, read: [0] } : STATIC_CHAT;

  useEffect(() => {
    if (!playing) return;
    const timeout = window.setTimeout(() => {
      if (step === STEPS.length - 1) setPlaying(false);
      else setStep(step + 1);
    }, 4000);
    return () => window.clearTimeout(timeout);
  }, [playing, step]);

  function playOrPause() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (step === STEPS.length - 1) setStep(0);
    setPlaying(true);
  }

  return (
    <div className="grid overflow-hidden rounded-[24px] border border-brand/12 bg-white shadow-card lg:grid-cols-[minmax(235px,0.75fr)_minmax(0,2.25fr)]">
      <div className="min-w-0 border-b border-brand/10 p-4 sm:p-6 lg:border-r lg:border-b-0">
        <div className="flex flex-wrap items-center justify-between gap-3 lg:flex-col lg:items-start lg:gap-4">
          <p className="text-sm font-medium text-ink">Suite walkthrough</p>
          <button
            type="button"
            onClick={playOrPause}
            className="min-h-10 rounded-full bg-brand px-3.5 py-2 text-xs font-semibold text-white outline-offset-4 hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-brand sm:px-4 sm:text-sm"
          >
            {playing ? "Pause walkthrough" : step === STEPS.length - 1 ? "Replay walkthrough" : "Play walkthrough"}
          </button>
        </div>
        <div role="group" aria-label="Suite walkthrough steps" className="mt-5 flex flex-wrap gap-2 lg:flex-col">
          {STEPS.map(({ label }, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={step === index}
              aria-controls={id}
              onClick={() => {
                setPlaying(false);
                setStep(index);
              }}
              className={`min-h-10 rounded-xl border px-3 py-2 text-left text-xs font-medium outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand sm:text-sm lg:min-h-12 lg:px-4 ${step === index ? "border-brand/20 bg-brand-soft text-brand" : "border-line bg-white text-ink-2 transition-colors hover:border-brand/30"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div id={id} className="min-w-0">
        <div className="grid gap-2 border-b border-brand/10 px-5 py-4 sm:px-7">
          <div aria-live="polite" aria-atomic="true">
            <h3 className="text-[19px] font-medium leading-tight text-ink sm:text-[22px]">{current.title}</h3>
            <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-muted">{current.text}</p>
          </div>
        </div>

        <div className="grid min-h-[415px] min-w-0 place-items-center overflow-hidden bg-gradient-to-br from-brand-soft via-white to-brand-soft/65 px-4 py-5 md:min-h-[455px] md:px-8 xl:min-h-[520px] 2xl:min-h-[535px]">
          <div key={step} className="grid w-full min-w-0 place-items-center motion-safe:animate-[suitePop_.42s_ease-out_both]">
            {step < 2 ? (
              <Screen width={BOARD.w} height={BOARD.h} className="hidden w-full max-w-[1000px] overflow-hidden rounded-xl shadow-lift ring-1 ring-line md:block">
                <SuiteDashboard story={story} chat={chat} />
              </Screen>
            ) : null}
            <Screen width={PHONE.w} height={PHONE.h} className={`w-full max-w-[224px] sm:max-w-[235px] ${step < 2 ? "md:hidden" : "md:max-w-[174px]"}`}>
              {hasReply ? (
                <SuitePhoneChat chat={chat} story={story} />
              ) : (
                <SuitePhone idPrefix={id} chat={chat} story={story} />
              )}
            </Screen>
          </div>
        </div>

        <div className="grid gap-1 border-t border-brand/10 bg-white px-5 py-4 sm:px-7">
          <p className="text-xs font-semibold text-brand">{hasReply ? "AI reply in the same conversation" : `Website inquiry from ${visitor.name}`}</p>
          <p className="text-sm leading-relaxed text-ink-2">{hasReply ? repliesFor(story)[0] : visitor.message}</p>
        </div>
      </div>
    </div>
  );
}
