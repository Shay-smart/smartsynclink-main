import type { BlogContent } from "@/content/blog";
import type { GlobalContent } from "@/content/global";
import { blogCategoryForTag, blogCategoriesForPost } from "@/lib/blog-categories";
import type { Post } from "@/lib/posts";
import { blogFilterHref, CirclePagination, TabRow } from "../blog/filters";
import { NewsletterBand, PostTile } from "../blog/parts";
import { Badge } from "../ui";

/**
 * The blog index as a section: title, category tabs with search, the post grid
 * split by the newsletter band, and pagination.
 *
 * Posts and the query string come from the page, not from content — the
 * builder places and edits the section, the database decides what it lists.
 * 1200 of container with 20 of padding makes 1160 of content, which is two 560
 * cards and the 40 between them.
 */
export function BlogIndex({
  data: blog,
  posts,
  searchParams,
  newsletter,
}: {
  data: BlogContent;
  posts: Post[];
  searchParams: { tag?: string; page?: string; q?: string };
  newsletter?: GlobalContent["footer"]["newsletter"];
}) {
  const { tag, page: pageParam, q } = searchParams;

  const active = tag ? blogCategoryForTag(tag) : undefined;

  const query = q?.trim() ?? "";
  const needle = query.toLowerCase();
  const matching = posts.filter((post) => {
    if (active && !blogCategoriesForPost(post).includes(active)) return false;
    if (!needle) return true;
    return `${post.title} ${post.excerpt}`.toLowerCase().includes(needle);
  });

  const perPage = Math.max(1, blog.perPage || 10);
  const totalPages = Math.max(1, Math.ceil(matching.length / perPage));
  const requestedPage = Number(pageParam);
  const page = Number.isSafeInteger(requestedPage) ? Math.min(Math.max(requestedPage, 1), totalPages) : 1;
  const shown = matching.slice((page - 1) * perPage, page * perPage);

  const split = Math.max(0, blog.beforeNewsletter ?? 4);
  const above = shown.slice(0, split);
  const below = shown.slice(split);

  const grid = "grid gap-x-10 gap-y-13 md:grid-cols-2";

  return (
    <section className="pb-24">
      {/* page title — the same badge + heading the sections use, left aligned */}
      <div className="mx-auto w-full max-w-[1200px] px-5 pt-[168px] pb-4">
        <Badge>{blog.badge}</Badge>
        <h1 className="mt-6 max-w-[18ch] text-[40px] font-medium leading-[1.1] tracking-[-0.03em] text-ink sm:text-[52px] lg:text-[60px]">
          {blog.heading}
        </h1>
        <p className="mt-5 max-w-[70ch] text-[16px] leading-[1.7] text-[#1E1E1E]">{blog.subheading}</p>
      </div>

      <TabRow
        active={active}
        placeholder={blog.search.placeholder}
        query={query}
      />

      <div className="mx-auto w-full max-w-[1200px] px-5 pt-12">
        {above.length ? (
          <div className={grid}>
            {above.map((post) => (
              <PostTile key={post.id} post={post} />
            ))}
          </div>
        ) : !shown.length ? (
          <p className="rounded-[10px] border border-dashed border-line px-6 py-16 text-center text-[16px] text-muted">
            {posts.length ? "Nothing matches that filter yet." : "No posts published yet."}
          </p>
        ) : null}
      </div>

      <NewsletterBand blog={blog} form={newsletter} />

      <div className="mx-auto w-full max-w-[1200px] px-5">
        {below.length ? (
          <div className={`${grid} pt-16`}>
            {below.map((post) => (
              <PostTile key={post.id} post={post} />
            ))}
          </div>
        ) : null}

        <CirclePagination page={page} total={totalPages} hrefFor={(n) => blogFilterHref(active?.name ?? null, query, n)} />
      </div>
    </section>
  );
}
