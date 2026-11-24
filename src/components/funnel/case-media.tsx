"use client";

import Image from "next/image";
import { useId, useState } from "react";

const VIEWS = [
  {
    label: "Landing page",
    src: "/images/work/mcneel/quote-page.webp",
    alt: "McNeel Plumbing’s landing page with its contact message and quote form",
    width: 1230,
    height: 910,
    description: "The landing page gives homeowners a clear next action to request a quote.",
  },
  {
    label: "Quote form",
    src: "/images/work/mcneel/quote-form-mobile.webp",
    alt: "The complete mobile quote form with service selection, contact details and a submit button",
    width: 362,
    height: 927,
    description: "The form collects the service needed and the details the team needs to follow up.",
  },
] as const;

export function FunnelCaseMedia() {
  const [active, setActive] = useState(0);
  const preview = VIEWS[active];
  const id = useId();

  return (
    <figure className="min-w-0 border-t border-brand/10 bg-page lg:border-t-0 lg:border-l">
      <div role="group" aria-label="Landing page preview" className="flex flex-wrap gap-2 border-b border-brand/10 bg-white p-3 sm:px-5">
        {VIEWS.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={index === active}
            aria-controls={id}
            onClick={() => setActive(index)}
            className={`min-h-10 rounded-full border px-4 py-2 text-sm font-medium outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-brand ${index === active ? "border-brand/16 bg-brand-soft text-brand" : "border-line bg-white text-ink-2 hover:border-brand/30"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div id={id} className="grid min-w-0 place-items-center bg-gradient-to-br from-brand-soft to-white p-3 sm:p-5">
        <Image
          key={preview.src}
          src={preview.src}
          alt={preview.alt}
          width={preview.width}
          height={preview.height}
          sizes={active === 0 ? "(max-width: 1023px) 94vw, (max-width: 1440px) 55vw, 780px" : "210px"}
          className={`block max-w-full rounded-[12px] border border-white/80 shadow-card motion-safe:animate-[suitePop_.36s_ease-out_both] ${active === 0 ? "h-auto w-full" : "h-auto max-h-[535px] w-auto object-contain"}`}
        />
      </div>
      <figcaption aria-live="polite" className="px-4 py-3 text-sm leading-relaxed text-muted sm:px-5">
        {preview.description}
      </figcaption>
    </figure>
  );
}
