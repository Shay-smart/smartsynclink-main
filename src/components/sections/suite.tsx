import type { HomeContent } from "@/content/home";
import { STORIES, type Story } from "@/lib/stage-intro";
import { Reveal } from "../reveal";
import { LeadAlert } from "../site-mockup";
import { StageMotion } from "../stage-motion";
import { SuiteLockup } from "../suite-logo";
import { SuiteWalkthrough } from "../suite-walkthrough";
import { LiveDashboard, LivePhone } from "../live-suite";
import { BOARD, PHONE } from "../suite-mockup";
import { Button, Container } from "../ui";
import { Deferred } from "../deferred";

/**
 * Arrangements of the same two shots, on the stage's own pixel grid.
 *   section — the phone over the dashboard's right-hand corner
 *   tile    — the phone in front on the left, the dashboard running off the
 *             right edge; for the bento tile, which is too narrow to show the
 *             whole screen at a readable size, so it shows the part that matters
 *   mobile  — the Suite section on a phone: the whole dashboard across the top,
 *             scaled to the screen's width (cut off at the edges it looked
 *             broken), and the phone big in front of its lower part. Both
 *             shots, as on a desktop — with the phone alone, people did not see
 *             there is a desktop app too.
 * `scale` draws the dashboard (and what plays over it) smaller than the phone.
 */
const LAYOUTS = {
  section: { board: { x: 0, y: 0 }, phone: { x: 1559, y: 309 }, w: 1559 + PHONE.w, h: 309 + PHONE.h, scale: 1 },
  tile: { board: { x: 200, y: 0 }, phone: { x: 0, y: 250 }, w: 200 + BOARD.w, h: 250 + PHONE.h, scale: 1 },
  mobile: { board: { x: 0, y: 0 }, phone: { x: (600 - PHONE.w) / 2, y: 190 }, w: 600, h: 190 + PHONE.h, scale: 600 / BOARD.w },
} as const;

/**
 * The desktop inbox with the mobile app laid over its corner, on one
 * fixed-size stage that scales as a single piece — identical at every width.
 * Used by the compact inbox preview in The Complete Solution.
 *
 * `idPrefix` keeps the phone's SVG gradient ids unique when two stages are on
 * the same page.
 */
export function SuiteStage({
  idPrefix,
  layout = "section",
  /** Carries the width: w-full normally, wider than its box to crop. */
  className = "w-full",
  /** Show a new inquiry arriving before the live chat begins. */
  intro = false,
  story = "medspa",
}: {
  idPrefix: string;
  layout?: keyof typeof LAYOUTS;
  className?: string;
  intro?: boolean;
  story?: Story;
}) {
  const STAGE = LAYOUTS[layout];
  const board = STAGE.board;
  const { visitor } = STORIES[story];
  // the dashboard's own grid, placed and scaled as one piece
  const desk = {
    left: board.x,
    top: board.y,
    width: BOARD.w,
    height: BOARD.h,
    transform: `scale(${STAGE.scale})`,
    transformOrigin: "0 0",
  } as const;
  // The whole drawing waits for the first interaction (see Deferred); the
  // placeholder holds its exact box so nothing moves when it arrives.
  return (
    <Deferred fallback={<div className={`relative ${className}`} style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }} />}>
    <StageMotion
      intro={intro}
      story={story}
      label={
        intro
          ? "The SmartSync Suite dashboard and mobile app receive a website inquiry and show the AI reply"
          : "The SmartSync Suite conversations dashboard, with the same inbox open in the mobile app"
      }
      className={`suite-stage relative ${className}`}
      style={{ aspectRatio: `${STAGE.w} / ${STAGE.h}` }}
    >
      <div
        className="suite-board"
        style={{ width: STAGE.w, height: STAGE.h, ["--stage-w" as string]: `${STAGE.w}px` }}
      >
        <div className="absolute" style={desk}>
          <div
            data-sa="board"
            className="absolute inset-0 overflow-hidden rounded-[14px] shadow-[0_30px_80px_-30px_rgba(14,14,20,0.35)] ring-1 ring-black/5"
          >
            <LiveDashboard story={story} />
            {intro ? (
              <div aria-hidden="true" className="pointer-events-none absolute left-[870px] top-[48px] origin-top-left scale-[1.6]">
                <LeadAlert visitor={visitor} />
              </div>
            ) : null}
          </div>
        </div>

        <div data-sa="phone" className="absolute" style={{ left: STAGE.phone.x, top: STAGE.phone.y }}>
          <div data-sa="float" className="will-change-transform">
            <LivePhone
              idPrefix={idPrefix}
              story={story}
              overlay={intro ? <LeadAlert visitor={visitor} /> : undefined}
            />
          </div>
        </div>
      </div>
    </StageMotion>
    </Deferred>
  );
}

export function Suite({ data, story }: { data: HomeContent["suite"]; story?: Story }) {
  return (
    <section id="suite" className="relative border-y border-brand/10 bg-gradient-to-b from-brand-soft/65 via-page to-page py-14 md:py-20 lg:py-24">
      <Container>
        <Reveal className="grid items-end gap-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-12" stagger={0.09}>
          <div>
            <SuiteLockup id="suite-lockup" size={36} />
            <h2 className="mt-6 max-w-[24ch] text-balance text-[37px] font-medium leading-[1.06] tracking-[-0.045em] text-ink sm:text-[48px] lg:text-[54px]">
              {data.heading}
            </h2>
          </div>
          <div>
            <p className="max-w-[54ch] text-[16px] font-medium leading-relaxed text-ink">{data.definition}</p>
            <p className="mt-2 max-w-[57ch] text-[15px] leading-relaxed text-muted">{data.body}</p>
            <Button cta={data.cta} className="mt-5" />
          </div>
        </Reveal>

        <div className="mt-8 md:mt-10">
          <SuiteWalkthrough story={story} />
        </div>

        <Reveal as="ul" className="mt-6 grid gap-5 border-t border-brand/10 pt-6 md:grid-cols-3 md:gap-8" stagger={0.08}>
          {data.points.map((point) => (
            <li key={point.title}>
              <p className="text-[18px] font-medium tracking-[-0.01em] text-ink">{point.title}</p>
              <p className="mt-2 text-[15px] leading-[1.6] text-muted">{point.body}</p>
            </li>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
