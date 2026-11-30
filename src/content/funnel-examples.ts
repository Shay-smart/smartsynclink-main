import type { Cta } from "./home";

export type FunnelView = {
  label: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  description: string;
  /** A phone-width capture, shown narrow rather than full width. */
  narrow?: boolean;
};

export type FunnelCase = { heading: string; body: string; cta: Cta; views: FunnelView[] };

export const MCNEEL_VIEWS: FunnelView[] = [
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
    narrow: true,
  },
];

/**
 * The live funnel example on each industry page, by builder page key. Every
 * industry shows its own client's funnel; `null` hides the card until a real
 * one is captured. Pages not listed (the home page) use the section content.
 */
export const industryFunnels: Record<string, FunnelCase | null> = {
  "industry:contractors": {
    heading: "McNeel Plumbing’s quote-request page",
    body: "Homeowners can choose a service and share what they need in one short form. See how the live page guides a visitor from interest to a quote request.",
    cta: { label: "Open the live landing page", href: "https://mcneelplumbing.net/contact-us#contact-form" },
    views: MCNEEL_VIEWS,
  },
  // Add the live funnel's screenshots under public/images/work/<client>/ and fill these in.
  "industry:aesthetics": null,
  "industry:realtors": null,
};
