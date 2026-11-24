import { generatePost } from "./ai";
import type { Autopilot } from "./autopilot";
import { blogCategoriesForPost, blogTopicCategory, nextBlogCategory, type BlogCategory } from "./blog-categories";
import { coverQueries, findCover } from "./pexels";
import { listPosts, upsertPost } from "./posts";

export async function writeAutopilotPost(
  cfg: Autopilot,
  options: { topic?: string; category?: BlogCategory } = {},
) {
  const posts = await listPosts(true, { strict: true });
  const category = options.category ?? blogTopicCategory(options.topic ?? "") ?? nextBlogCategory(posts);
  const recentCategoryTitles = posts
    .filter((post) => blogCategoriesForPost(post).includes(category))
    .slice(0, 10)
    .map((post) => post.title);
  const draft = await generatePost(cfg, {
    category,
    topic: options.topic,
    avoidTitles: recentCategoryTitles,
  });
  const cover = await findCover(coverQueries(draft.tags), posts.map((post) => post.cover).filter(Boolean));
  const status = cfg.auto_publish ? "published" : "draft";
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
