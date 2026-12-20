import { industryFunnels, MCNEEL_VIEWS, type FunnelView } from "@/content/funnel-examples";
import type { HomeContent } from "@/content/home";
import { FunnelCaseMedia } from "../funnel/case-media";
import { FunnelEditorScreen } from "../funnel/editor-screen";
import { FUNNEL_BOARD, FunnelListScreen } from "../funnel/list-screen";
import { FunnelMetricsScreen } from "../funnel/metrics-screen";
import { FUNNEL_MOBILE, FunnelEditorMobile, FunnelListMobile, FunnelMetricsMobile } from "../funnel/mobile-screens";
import { FunnelShowcase } from "../funnel/showcase";
import { Reveal } from "../reveal";
import { SuiteLockup } from "../suite-logo";
import { Button, Container } from "../ui";
import { Deferred } from "../deferred";

type FunnelExample = HomeContent["funnel"]["example"];

function webPreviewUrl(href: string) {
  try {
    const url = new URL(href);
    if (url.protocol === "https:" || url.protocol === "http:") return url;
  } catch {
    // Relative builder links can still render a CTA.
  }
}

function LiveFunnelPreview({ example, href, views }: { example: FunnelExample; href: string; views?: FunnelView[] }) {
  const url = webPreviewUrl(href);
  const isMcNeel =
    url?.hostname.replace(/^www\./, "") === "mcneelplumbing.net" &&
    url.pathname.replace(/\/$/, "") === "/contact-us";
  const shots = views?.length ? views : isMcNeel ? MCNEEL_VIEWS : undefined;

  return (
    <Reveal
      className={`mt-9 grid overflow-hidden rounded-[24px] border border-brand/12 bg-white shadow-card md:mt-12 ${url || shots ? "lg:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)]" : ""}`}
    >
      <div className="flex min-w-0 flex-col justify-center bg-gradient-to-b from-white to-brand-soft/60 p-6 sm:p-8 xl:p-11">
        <p className="flex items-center gap-2 text-sm font-medium text-brand">
          <span aria-hidden="true" className="h-px w-5 bg-current" />
          Live funnel example
        </p>
        <h3 className="mt-4 max-w-[22ch] text-pretty text-[32px] font-medium leading-[1.09] tracking-[-0.04em] text-ink sm:text-[42px]">
          {example.heading}
        </h3>
        <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-ink-2">{example.body}</p>
        {url ? <p className="mt-5 break-all text-sm text-muted">{url.hostname}</p> : null}
        <a
          href={href}
          className="mt-4 inline-flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full bg-gradient-to-r from-brand-blue to-brand px-5 py-3 text-sm font-medium text-white outline-offset-4 focus-visible:outline-2 focus-visible:outline-brand"
        >
          {example.cta.label || "Open the live landing page"}
          <span aria-hidden="true">↗</span>
        </a>
      </div>

      {shots ? (
        <FunnelCaseMedia views={shots} />
      ) : url ? (
        <iframe
          src={url.href}
          title={example.heading}
          loading="lazy"
          referrerPolicy="no-referrer"
          sandbox=""
          tabIndex={-1}
          className="pointer-events-none block h-96 w-full border-t border-brand/10 bg-white sm:h-[32rem] lg:border-t-0 lg:border-l"
        />
      ) : null}
    </Reveal>
  );
}

/**
 * SmartSync funnel: the workspace, the editor and the metrics, taking turns on
 * one stage. The screens render here on the server; the showcase only decides
 * which one is showing and animates the change.
 */
export function Funnel({ data, pageKey }: { data: HomeContent["funnel"]; pageKey?: string }) {
  // Industry pages show their own industry's funnel (or none yet); the rest use the section content.
  const industryCase = pageKey && pageKey in industryFunnels ? industryFunnels[pageKey] : undefined;
  const example = industryCase === undefined ? data.example : industryCase;
  const exampleHref = example?.cta?.href?.trim();

  return (
    <section id="funnel" className="relative overflow-hidden py-14 md:py-24 lg:py-28">
      <Container>
        <Reveal className="flex flex-col items-center text-center" stagger={0.1}>
          <SuiteLockup id="funnel-lockup" product="funnel" size={36} />
          <h2 className="mt-8 max-w-[20ch] text-balance text-[36px] font-medium leading-[1.12] tracking-[-0.03em] text-ink sm:text-[48px] lg:text-[56px]">
            {data.heading}
          </h2>
          <p className="mt-6 max-w-[64ch] text-[16px] leading-[1.7] text-[#1E1E1E]">
            {data.body}
          </p>
          <Button cta={data.cta} className="mt-9" />
        </Reveal>

        {example && exampleHref ? (
          <LiveFunnelPreview example={example} href={exampleHref} views={industryCase?.views} />
        ) : null}

        <Reveal as="ul" className="mt-10 grid gap-4 md:mt-14 md:grid-cols-3" stagger={0.08} delay={0.1}>
          {data.points.map((point) => (
            <li key={point.title} className="rounded-2xl border border-line bg-white p-6">
              <p className="text-[18px] font-medium tracking-[-0.01em] text-ink">{point.title}</p>
              <p className="mt-2 text-[15px] leading-[1.6] text-muted">{point.body}</p>
            </li>
          ))}
        </Reveal>

        <div className="relative mt-10 md:mt-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[8%] top-[15%] bottom-0 rounded-full bg-[radial-gradient(closest-side,rgba(51,0,234,0.14),transparent)] blur-2xl"
          />
          {/* the three drawn screens are most of this section's HTML; they arrive
              with the visitor's first interaction (see Deferred) */}
          <Deferred fallback={<div className="relative" style={{ aspectRatio: `${FUNNEL_BOARD.w} / ${FUNNEL_BOARD.h}` }} />}>
          <FunnelShowcase
            tabs={data.tabs}
            width={FUNNEL_BOARD.w}
            height={FUNNEL_BOARD.h}
            screens={[
              <FunnelListScreen key="list" />,
              <FunnelEditorScreen key="editor" />,
              <FunnelMetricsScreen key="metrics" />,
            ]}
            mobile={{
              width: FUNNEL_MOBILE.w,
              height: FUNNEL_MOBILE.h,
              screens: [
                <FunnelListMobile key="list" />,
                <FunnelEditorMobile key="editor" />,
                <FunnelMetricsMobile key="metrics" />,
              ],
            }}
          />
          </Deferred>
        </div>
      </Container>
    </section>
  );
}
