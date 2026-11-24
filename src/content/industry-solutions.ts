import type { Cta, Media } from "./home";

export type IndustrySolutionsContent = {
  heading: string;
  body: string;
  features: string[];
  image: Media;
  cta: Cta;
};

const appointment = { label: "Book an Appointment", href: "#contact" };

export const industrySolutions: Record<string, IndustrySolutionsContent> = {
  "industry:aesthetics": {
    heading: "Answer treatment questions while clients are ready to book.",
    body: "Show treatments on a booking-ready website, respond around the clock and send consultation reminders automatically.",
    features: ["Treatment pages built for booking", "24/7 AI receptionist", "Consultation reminders and rebooking"],
    image: { src: "/images/solutions-aesthetics.webp", alt: "An aesthetics clinician talking with a client in a treatment room" },
    cta: appointment,
  },
  "industry:contractors": {
    heading: "Collect the job details before you call back.",
    body: "Give homeowners an easy way to request an estimate. Missed calls get a text back, and each request stays in one pipeline.",
    features: ["Quote-ready website", "Missed-call text-back", "Estimate tracking and follow-up"],
    image: { src: "/images/solutions-contractors.webp", alt: "A contractor reviewing renovation plans with a homeowner" },
    cta: appointment,
  },
  "industry:realtors": {
    heading: "Keep every listing enquiry in one place.",
    body: "Bring leads from listings and website forms into one inbox, then qualify buyers and arrange the next showing.",
    features: ["Listing pages with lead capture", "One inbox for buyer enquiries", "Showing scheduling and follow-up"],
    image: { src: "/images/solutions-realtors.webp", alt: "A realtor showing a home to two prospective buyers" },
    cta: appointment,
  },
};
