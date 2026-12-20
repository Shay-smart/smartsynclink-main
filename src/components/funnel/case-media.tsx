"use client";

import Image from "next/image";
import { useId, useState } from "react";
import type { FunnelView } from "@/content/funnel-examples";

export function FunnelCaseMedia({ views }: { views: FunnelView[] }) {
  const [active, setActive] = useState(0);
  const preview = views[active] ?? views[0];
  const id = useId();
  if (!preview) return null;

  return (
    <figure className="min-w-0 border-t border-brand/10 bg-page lg:border-t-0 lg:border-l">
      {views.length > 1 ? (
        <div role="group" aria-label="Landing page preview" className="flex flex-wrap gap-2 border-b border-brand/10 bg-white p-3 sm:px-5">
          {views.map(({ label }, index) => (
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
      ) : null}
      <div id={id} className="grid min-w-0 place-items-center bg-gradient-to-br from-brand-soft to-white p-3 sm:p-5">
        <Image
          key={preview.src}
          src={preview.src}
          alt={preview.alt}
          width={preview.width}
          height={preview.height}
          sizes={preview.narrow ? "210px" : "(max-width: 1023px) 94vw, (max-width: 1440px) 55vw, 780px"}
          className={`block max-w-full rounded-[12px] border border-white/80 shadow-card motion-safe:animate-[suitePop_.36s_ease-out_both] ${preview.narrow ? "h-auto max-h-[535px] w-auto object-contain" : "h-auto w-full"}`}
        />
      </div>
      <figcaption aria-live="polite" className="px-4 py-3 text-sm leading-relaxed text-muted sm:px-5">
        {preview.description}
      </figcaption>
    </figure>
  );
}
