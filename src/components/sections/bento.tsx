import type { Bullet, HomeContent } from "@/content/home";
import { AssistantOrb } from "../assistant-orb";
import { BookingBand } from "../booking-band";
import { CampaignMotion } from "../campaign-motion";
import { Lottie } from "../lottie";
import { Reveal } from "../reveal";
import { Button, CheckSolid, Container, Media } from "../ui";
import { SuiteStage } from "./suite";
import { Deferred } from "../deferred";
import { CampaignBox } from "../campaign-art";

function FeaturePoints({ bullets }: { bullets: Bullet[] }) {
  if (!bullets.length) return null;
  return (
    <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5">
      {bullets.map(({ title }) => (
        <li key={title} className="flex items-center gap-2 text-sm leading-snug text-ink">
          <CheckSolid className="size-[15px] shrink-0 text-brand" />
          {title}
        </li>
      ))}
    </ul>
  );
}

const titleClass = "text-pretty text-[29px] font-medium leading-[1.1] tracking-[-0.038em] text-ink sm:text-[34px]";
const bodyClass = "mt-2 max-w-[48ch] text-[15px] leading-relaxed text-muted";

export function Bento({ data }: { data: HomeContent["bento"] }) {
  const { intro, voice, inbox, campaigns, booking } = data;

  return (
    <section id="solutions" className="border-y border-line bg-white py-10 md:py-16 lg:py-20">
      <Container>
        <BookingBand booking={booking} />

        <Reveal className="mt-10 grid grid-cols-[minmax(0,1fr)_80px] items-center gap-4 sm:grid-cols-[minmax(0,1fr)_150px] sm:gap-6 md:mt-14 md:grid-cols-[minmax(0,1fr)_190px]">
          <div>
            <h2 className="text-balance text-[37px] font-medium leading-[1.03] tracking-[-0.05em] text-ink sm:text-[53px] lg:text-[63px]">
              {intro.eyebrow || intro.heading}
            </h2>
            {intro.body ? <p className="mt-4 max-w-[56ch] text-[16px] leading-relaxed text-muted">{intro.body}</p> : null}
          </div>
          <div className="relative isolate grid w-full place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-blue to-brand p-1.5 sm:rounded-[20px] sm:p-3 md:p-4">
            {intro.image?.src ? (
              <Media image={intro.image} variant="plain" sizes="190px" fit="contain" className="aspect-square w-full" />
            ) : (
              <Deferred fallback={<div className="aspect-[404/388] w-full" />}><AssistantOrb /></Deferred>
            )}
          </div>
        </Reveal>

        <Reveal className="mt-7 grid gap-5 lg:grid-cols-[1.07fr_0.93fr]" stagger={0.09}>
          <article className="flex min-w-0 flex-col overflow-hidden rounded-[24px] border border-brand/12 bg-gradient-to-b from-brand-soft/80 to-white">
            <div className="mx-4 mt-4 grid place-items-center rounded-[16px] bg-white/70 sm:mx-6 sm:mt-6">
              <Lottie
                src="/lottie/voice-ai.json"
                speed={0.7}
                label="An AI receptionist with a headset answering calls and messages around the clock"
                className="aspect-square w-full max-w-[300px] sm:max-w-[330px]"
              />
            </div>
            <div className="p-6 pt-5 sm:p-8 sm:pt-6">
              <h3 className={titleClass}>{voice.heading}</h3>
              <p className={bodyClass}>{voice.body}</p>
              <FeaturePoints bullets={voice.bullets} />
              <Button cta={voice.cta} variant="outline" className="mt-5 w-fit" />
            </div>
          </article>

          <article className="flex min-w-0 flex-col overflow-hidden rounded-[24px] border border-brand/12 bg-gradient-to-b from-brand-soft/80 to-white">
            <div className="p-6 pb-5 sm:p-8 sm:pb-6">
              <h3 className={titleClass}>{inbox.heading}</h3>
              <p className={bodyClass}>{inbox.body}</p>
              <FeaturePoints bullets={inbox.bullets} />
              <Button cta={inbox.cta} variant="outline" className="mt-5 w-fit" />
            </div>
            <div className="relative isolate mx-4 mt-auto min-h-[230px] overflow-hidden rounded-[16px] bg-white/70 sm:mx-6 sm:min-h-[280px]">
              <Lottie
                src="/lottie/inbox.json"
                label="Two people chatting in message bubbles"
                className="absolute inset-y-0 right-0 w-[68%]"
              />
              <div className="absolute bottom-3 left-3 w-[48%] max-w-[230px] rounded-[12px] border border-white/85 bg-white/90 px-1.5 py-2 shadow-lift sm:bottom-4 sm:left-4">
                <SuiteStage idPrefix="bento-stage" layout="tile" className="w-full" />
              </div>
            </div>
            <div className="h-4 sm:h-6" />
          </article>
        </Reveal>

        <Reveal className="mt-5">
          <article className="grid overflow-hidden rounded-[24px] border border-line bg-page lg:grid-cols-[0.82fr_1.18fr]">
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
              <h3 className={titleClass}>{campaigns.heading}</h3>
              <p className={bodyClass}>{campaigns.body}</p>
              <FeaturePoints bullets={campaigns.bullets} />
              <Button cta={campaigns.cta} about={campaigns.heading} variant="outline" className="mt-5 w-fit" />
            </div>
            <div className="relative isolate grid min-w-0 place-items-center overflow-hidden bg-brand-soft p-4 sm:p-6">
              {campaigns.image?.src ? (
                <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.10]">
                  <Media image={campaigns.image} variant="plain" sizes="(max-width: 1023px) 100vw, 58vw" className="h-full w-full" />
                </div>
              ) : null}
              <Deferred fallback={<CampaignBox layout="wide" className="w-full max-w-[565px]" />}><CampaignMotion layout="wide" className="w-full max-w-[565px]" /></Deferred>
            </div>
          </article>
        </Reveal>
      </Container>
    </section>
  );
}
