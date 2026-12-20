import type { Post } from "./posts";

export const BLOG_CATEGORIES = [
  {
    name: "Medspa",
    audience: "aesthetics clinics and med spas",
    terms: /\b(?:(?:medical )?aesthetics?(?: clinics?)?|med\s*spas?|medical\s*spas?|cosmetic clinics?)\b/i,
    topics: [
      "Turning missed treatment inquiries into booked consultations",
      "Following up after a consultation without adding front-desk work",
      "Reducing appointment no-shows at an aesthetics clinic",
    ],
  },
  {
    name: "Realtors",
    audience: "real estate agents and brokerages",
    terms: /\b(?:realtors?|real\s*estate(?: agents?)?|brokerages?|realty|open houses?)\b/i,
    topics: [
      "Following up with open-house visitors before they lose interest",
      "Routing new listing inquiries to the right real estate agent",
      "Turning a home valuation request into a listing appointment",
    ],
  },
  {
    name: "Contractors",
    audience: "home service contractors and trade business owners",
    terms: /\b(?:(?:home service |general )?contractors?|contracting|home services?|(?:home )?renovations?|remodel(?:ing|ling|ers?)?|roofing|plumbing|hvac)\b/i,
    topics: [
      "Qualifying new job inquiries while the crew is on site",
      "Following up on estimates and keeping homeowners informed",
      "Building a landing page that turns local searches into quote requests",
    ],
  },
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

function normalizeTag(tag: string) {
  return tag.toLowerCase().replace(/[-_]+/g, " ").trim().replace(/\s+/g, " ");
}

export function blogCategoryForTag(tag: string) {
  const normalized = normalizeTag(tag);
  return BLOG_CATEGORIES.find((category) => normalized.match(category.terms)?.[0] === normalized);
}

function categoriesIn(text: string) {
  return BLOG_CATEGORIES.filter((category) => category.terms.test(text.replaceAll("-", " ")));
}

type PostClassification = Pick<Post, "tags" | "title" | "excerpt">;

export function blogCategoriesForPost(post: PostClassification) {
  const assigned = new Set(post.tags.map(blogCategoryForTag));
  const categories = BLOG_CATEGORIES.filter((category) => assigned.has(category));
  return categories.length ? categories : categoriesIn(`${post.tags.join(" ")} ${post.title} ${post.excerpt}`);
}

export function nextBlogCategory(posts: (PostClassification & Pick<Post, "source" | "created_at">)[]) {
  // Drafts count as runs too. Publication dates can change when editors publish or unpublish them.
  const previous = posts
    .filter((post) => post.source === "autopilot")
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map(blogCategoriesForPost)
    .find((categories) => categories.length === 1)?.[0];
  const index = previous ? BLOG_CATEGORIES.indexOf(previous) : -1;
  return BLOG_CATEGORIES[(index + 1) % BLOG_CATEGORIES.length];
}

export function blogTopicCategory(topic: string) {
  const prefix = topic.match(/^(.+?):/)?.[1];
  const labeled = prefix ? blogCategoryForTag(prefix) : undefined;
  if (labeled) return labeled;

  const matches = categoriesIn(topic);
  return matches.length === 1 ? matches[0] : undefined;
}

export function pickBlogTopic(topics: string[], category?: BlogCategory): string | undefined {
  const relevant = category
    ? topics.filter((topic) => blogTopicCategory(topic) === category)
    : topics;
  const pool = relevant.length ? relevant : category?.topics ?? [];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function blogTagsForCategory(tags: string[], category: BlogCategory) {
  const topics = tags.map((tag) => tag.trim()).filter((tag) =>
    tag && !blogCategoryForTag(tag) && categoriesIn(tag).every((match) => match === category),
  );
  return [category.name, ...new Set(topics)];
}
