import { industryAnimation, type IndustrySolutionsContent } from "@/content/industry-solutions";
import type { Story } from "@/lib/stage-intro";
import { Lottie } from "../lottie";
import { Reveal } from "../reveal";
import { Button, CheckSolid, Container } from "../ui";

export function IndustrySolutions({ data, story }: { data: IndustrySolutionsContent; story: Story }) {
  const animation = industryAnimation[story];
  return (
    <section id="solutions" className="border-y border-brand/10 bg-gradient-to-b from-brand-soft/60 to-page py-10 md:py-16 lg:py-20">
      <Container>
        <Reveal className="overflow-hidden rounded-[24px] border border-brand/12 bg-white shadow-[0_25px_70px_-52px_rgba(38,0,176,.55)]">
          <div className="grid items-stretch lg:grid-cols-[0.93fr_1.07fr]">
            <div className="flex min-w-0 flex-col justify-center p-6 sm:p-9 lg:p-12 xl:p-13">
              <p className="flex items-center gap-2.5 text-sm font-medium text-brand">
                <span aria-hidden="true" className="h-px w-6 bg-current" />
                SmartSyncLink Solutions
              </p>
              <h2 className="mt-4 max-w-[23ch] text-balance text-[34px] font-medium leading-[1.08] tracking-[-0.04em] text-ink sm:text-[45px] xl:text-[52px]">
                {data.heading}
              </h2>
              <p className="mt-4 max-w-[50ch] text-[15px] leading-[1.7] text-muted sm:text-base">{data.body}</p>
              <Button cta={data.cta} className="mt-6 w-fit" />
            </div>
            <div className="relative isolate flex items-center justify-center bg-gradient-to-br from-brand-blue via-brand to-brand-deep p-4 sm:p-7 lg:p-8">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,white_0.8px,transparent_0.94px)] bg-[size:22px_22px] opacity-[0.13]" />
              <div className="grid aspect-[3/2] w-full place-items-center rounded-[16px] bg-white shadow-[0_22px_45px_-28px_rgba(14,14,20,.72)] ring-1 ring-white/25">
                <Lottie src={animation.src} label={animation.label} className="h-[88%] w-[88%]" />
              </div>
            </div>
          </div>

          {data.features.length ? (
            <ul className="grid divide-y divide-brand/10 border-t border-brand/10 bg-brand-soft/40 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {data.features.map((feature) => (
                <li key={feature} className="flex min-w-0 items-center gap-3 px-6 py-3.5 text-sm font-medium leading-snug text-ink sm:py-4 lg:px-10">
                  <CheckSolid className="size-[17px] shrink-0 text-brand" />
                  {feature}
                </li>
              ))}
            </ul>
          ) : null}
        </Reveal>
      </Container>
    </section>
  );
}
