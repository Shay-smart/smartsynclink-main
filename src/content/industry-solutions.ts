import type { Story } from "@/lib/stage-intro";
import type { Cta } from "./home";

export type IndustrySolutionsContent = {
  heading: string;
  body: string;
  features: string[];
  cta: Cta;
};

const appointment = { label: "Book an Appointment", href: "#contact" };

export const industrySolutions: Record<string, IndustrySolutionsContent> = {
  "industry:aesthetics": {
    heading: "Answer treatment questions while clients are ready to book.",
    body: "Show treatments on a booking-ready website, respond around the clock and send consultation reminders automatically.",
    features: ["Treatment pages built for booking", "24/7 AI receptionist", "Consultation reminders and rebooking"],
    cta: appointment,
  },
  "industry:contractors": {
    heading: "Collect the job details before you call back.",
    body: "Give homeowners an easy way to request an estimate. Missed calls get a text back, and each request stays in one pipeline.",
    features: ["Quote-ready website", "Missed-call text-back", "Estimate tracking and follow-up"],
    cta: appointment,
  },
  "industry:realtors": {
    heading: "Keep every listing enquiry in one place.",
    body: "Bring leads from listings and website forms into one inbox, then qualify buyers and arrange the next showing.",
    features: ["Listing pages with lead capture", "One inbox for buyer enquiries", "Showing scheduling and follow-up"],
    cta: appointment,
  },
};

/** The LottieFiles animation beside the copy, per industry story. */
export const industryAnimation: Record<Story, { src: string; label: string }> = {
  medspa: { src: "/lottie/aesthetics.json", label: "Skincare products, candles and flowers on a spa counter" },
  contractor: { src: "/lottie/contractors.json", label: "A plumber repairing the pipes of a water heater" },
  realtor: { src: "/lottie/realtors.json", label: "Agents beside a house on a signed property contract" },
};
