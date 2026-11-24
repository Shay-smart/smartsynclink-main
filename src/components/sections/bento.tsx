import { defaultHomeContent, type Bullet, type HomeContent } from "@/content/home";
import { AssistantOrb } from "../assistant-orb";
import { BookingBand } from "../booking-band";
import { CampaignMotion } from "../campaign-motion";
import { Reveal } from "../reveal";
import { Button, CheckSolid, Container, Media } from "../ui";
import { SuiteStage } from "./suite";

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
  const voiceImage = voice.image?.src ? voice.image : defaultHomeContent.bento.voice.image;
  const inboxImage = inbox.image?.src ? inbox.image : defaultHomeContent.bento.inbox.image;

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
              <AssistantOrb />
            )}
          </div>
        </Reveal>

        <Reveal className="mt-7 grid gap-5 lg:grid-cols-[1.07fr_0.93fr]" stagger={0.09}>
          <article className="relative isolate flex flex-col overflow-hidden rounded-[24px] border border-line bg-surface p-4 sm:min-h-[480px] sm:items-end sm:justify-end sm:bg-ink sm:p-8">
            <div className="-mx-4 -mt-4 aspect-[1.68] sm:absolute sm:inset-0 sm:-z-20 sm:m-0 sm:aspect-auto">
              <Media image={voiceImage} variant="plain" sizes="(max-width: 1023px) 100vw, 55vw" className="h-full w-full [&_img]:object-[45%_65%]" />
            </div>
            <div aria-hidden="true" className="absolute inset-0 -z-10 hidden bg-gradient-to-t from-ink/48 via-ink/12 to-transparent sm:block" />
            <div className="relative -mt-5 rounded-[18px] bg-white/97 p-5 shadow-lift sm:mt-0 sm:max-w-[40ch] sm:p-6">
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
            <div className="relative isolate mx-4 mt-auto min-h-[210px] overflow-hidden rounded-[16px] sm:mx-6 sm:min-h-[260px]">
              <div className="absolute inset-0">
                <Media image={inboxImage} variant="plain" sizes="(max-width: 1023px) 100vw, 44vw" className="h-full w-full [&_img]:object-[66%_center]" />
              </div>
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
              <Button cta={campaigns.cta} variant="outline" className="mt-5 w-fit" />
            </div>
            <div className="relative isolate grid min-w-0 place-items-center overflow-hidden bg-brand-soft p-4 sm:p-6">
              {campaigns.image?.src ? (
                <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.10]">
                  <Media image={campaigns.image} variant="plain" sizes="(max-width: 1023px) 100vw, 58vw" className="h-full w-full" />
                </div>
              ) : null}
              <CampaignMotion layout="wide" className="w-full max-w-[565px]" />
            </div>
          </article>
        </Reveal>
      </Container>
    </section>
  );
}
