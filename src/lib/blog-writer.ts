import { findOverlap, generatePost, suggestTopics } from "./ai";
import { MAX_POSTS_PER_WEEK, publishedThisWeek, type Autopilot } from "./autopilot";
import { blogTopicCategory, nextBlogCategory, pickBlogTopic, type BlogCategory } from "./blog-categories";
import { coverQueries, findCover } from "./pexels";
import { listPosts, upsertPost } from "./posts";

/**
 * A topic nobody has written yet. The configured topic list is small, and
 * picking from it at random wrote the same few articles again and again, so
 * the model is asked for a fresh one first, given every title on the site;
 * the configured list is the fallback when that call fails.
 */
async function freshTopic(cfg: Autopilot, category: BlogCategory, titles: string[]) {
  try {
    const topics = await suggestTopics(cfg, { count: 6, existing: titles });
    const mine = topics.filter((topic) => blogTopicCategory(topic) === category);
    if (mine.length) return mine[0];
  } catch (error) {
    console.error("topic suggestion failed, using the configured list:", error);
  }
  return pickBlogTopic(cfg.topics, category);
}

export async function writeAutopilotPost(
  cfg: Autopilot,
  options: { topic?: string; category?: BlogCategory } = {},
) {
  const posts = await listPosts(true, { strict: true });
  const category = options.category ?? blogTopicCategory(options.topic ?? "") ?? nextBlogCategory(posts);
  // every title on the site, not just this category's last ten: a repeat
  // anywhere is a page competing with another page for the same search
  const titles = [...new Set(posts.map((post) => post.title))];
  const topic = options.topic?.trim() || (await freshTopic(cfg, category, titles));

  let draft = await generatePost(cfg, { category, topic, avoidTitles: titles });
  let overlap = await findOverlap(cfg, draft, titles);
  if (overlap) {
    // one more try with the clash named, then give up rather than publish a duplicate
    draft = await generatePost(cfg, {
      category,
      topic: `${topic} (a different question from "${overlap}", which the site already covers)`,
      avoidTitles: titles,
    });
    overlap = await findOverlap(cfg, draft, titles);
    if (overlap) {
      throw new Error(`Skipped: the draft "${draft.title}" repeats the existing article "${overlap}". Add new topics in the autopilot brief.`);
    }
  }

  const cover = await findCover(coverQueries(draft.tags), posts.map((post) => post.cover).filter(Boolean));
  // the weekly cap holds for manual runs too: past it, the post waits as a draft
  const underCap = (await publishedThisWeek()) < MAX_POSTS_PER_WEEK;
  const status = cfg.auto_publish && underCap ? "published" : "draft";
  const id = await upsertPost({
    title: draft.title,
    excerpt: draft.excerpt,
    body: draft.body_markdown,
    tags: draft.tags,
    cover: cover ?? "",
    status,
    source: "autopilot",
  });

  return { id, title: draft.title, category: category.name, status };
}
