import Form from "next/form";
import Link from "next/link";
import { BLOG_CATEGORIES, type BlogCategory } from "@/lib/blog-categories";
import { LinkPending } from "./link-pending";

export function blogFilterHref(tag: BlogCategory["name"] | null, query: string, page = 1) {
  const params = new URLSearchParams();
  if (tag) params.set("tag", tag);
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/blog?${search}` : "/blog";
}

/**
 * Category pills and pagination.
 *
 * Both are plain links carrying query parameters, not client state. That keeps
 * every filtered page shareable and crawlable, and the blog index stays a
 * server component with no JavaScript of its own.
 */

/**
 * Numbered pages with an ellipsis once the run gets long.
 *
 * The window is the first page, the last three, and whatever surrounds the
 * current one — the design shows "1 2 3 … 8 9 10", which is that rule at ten
 * pages. Fewer pages simply means no gap appears.
 */
function pageList(current: number, total: number): (number | "gap")[] {
  const keep = new Set<number>([1, total - 2, total - 1, total, current - 1, current, current + 1]);
  const pages = [...keep].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);

  const out: (number | "gap")[] = [];
  pages.forEach((n, i) => {
    if (i && n - (pages[i - 1] as number) > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

export function Pagination({
  page,
  total,
  hrefFor,
}: {
  page: number;
  total: number;
  hrefFor: (page: number) => string;
}) {
  if (total <= 1) return null;

  const step =
    "inline-flex items-center gap-2 text-[14px] text-[#1E1E1E] transition-colors hover:text-brand";
  const dim = "inline-flex items-center gap-2 text-[14px] text-muted";

  return (
    <nav
      aria-label="Pagination"
      className="mt-14 flex items-center justify-between border-t border-line pt-6"
    >
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={step}>
          <span aria-hidden="true">←</span> Previous
        </Link>
      ) : (
        <span className={dim} aria-disabled="true">
          <span aria-hidden="true">←</span> Previous
        </span>
      )}

      <ol className="flex items-center gap-1.5">
        {pageList(page, total).map((entry, i) =>
          entry === "gap" ? (
            <li key={`gap-${i}`} className="px-1 text-[14px] text-muted">
              …
            </li>
          ) : (
            <li key={entry}>
              <Link
                href={hrefFor(entry)}
                aria-current={entry === page ? "page" : undefined}
                className={`grid size-8 place-items-center rounded-[7px] text-[14px] transition-colors ${
                  entry === page
                    ? "bg-gradient-to-r from-[#052EFF] to-[#3300EA] text-white"
                    : "text-[#1E1E1E] hover:bg-surface"
                }`}
              >
                {entry}
              </Link>
            </li>
          ),
        )}
      </ol>

      {page < total ? (
        <Link href={hrefFor(page + 1)} className={step}>
          Next <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span className={dim} aria-disabled="true">
          Next <span aria-hidden="true">→</span>
        </span>
      )}
    </nav>
  );
}

/**
 * Sidebar search on the single post page — a GET back to the index.
 *
 * One tall pill on a soft ground, matching the reference: the field is the
 * control, not a small box inside a bordered card.
 */
export function SearchBox({
  placeholder,
  defaultValue = "",
}: {
  placeholder: string;
  defaultValue?: string;
}) {
  return (
    <form action="/blog" className="rounded-[16px] bg-surface p-3">
      <label className="sr-only" htmlFor="blog-search">
        Search articles
      </label>
      <input
        id="blog-search"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full rounded-full bg-white px-6 py-3.5 text-[15px] text-ink outline-none placeholder:text-[#BFBFBF] focus-visible:ring-2 focus-visible:ring-brand"
      />
    </form>
  );
}

export function TabRow({
  active,
  placeholder,
  query = "",
}: {
  active: BlogCategory | undefined;
  placeholder: string;
  query?: string;
}) {
  const tab = (on: boolean) =>
    `cursor-pointer rounded-full px-4 py-2.5 text-[15px] font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 ${
      on
        ? "bg-gradient-to-r from-[#052EFF] to-[#3300EA] text-white"
        : "bg-surface text-[#1E1E1E] hover:bg-black/[0.06]"
    }`;

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-5 pt-10 md:flex-row md:items-start md:justify-between md:gap-6">
      <div
        role="group"
        aria-label="Article categories"
        className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5"
      >
        {BLOG_CATEGORIES.map((category) => {
          const selected = category === active;
          return (
            <Form key={category.name} action="/blog" scroll={false}>
              {query ? <input type="hidden" name="q" value={query} /> : null}
              {!selected ? <input type="hidden" name="tag" value={category.name} /> : null}
              <button type="submit" aria-pressed={selected} className={tab(selected)}>
                {category.name}
              </button>
            </Form>
          );
        })}
      </div>

      {/* a fixed width, not a share of what is left: flex-1 against a row of
          tags gave the box whatever the tags did not want, which was nothing */}
      <Form action="/blog" scroll={false} className="relative w-full shrink-0 md:w-[340px]">
        {active ? <input type="hidden" name="tag" value={active.name} /> : null}
        <label className="sr-only" htmlFor="blog-q">
          Search articles
        </label>
        <input
          key={query}
          id="blog-q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder={placeholder}
          className="h-11 w-full rounded-full bg-surface pr-4 pl-[46px] text-[15px] text-ink outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-brand"
        />
        <button
          type="submit"
          aria-label="Search articles"
          className="absolute inset-y-0 left-0 grid w-[46px] place-items-center rounded-full text-muted hover:text-brand focus-visible:ring-2 focus-visible:ring-brand"
        >
          <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="9" cy="9" r="6" />
            <path d="m13.5 13.5 4 4" strokeLinecap="round" />
          </svg>
        </button>
      </Form>
    </div>
  );
}

/**
 * Numbered circles, the reference's pagination.
 *
 * Same window rule as `Pagination` above — first, last three, current ± 1 —
 * drawn as 40px rings with an arrow to the next page.
 */
export function CirclePagination({
  page,
  total,
  hrefFor,
}: {
  page: number;
  total: number;
  hrefFor: (page: number) => string;
}) {
  if (total <= 1) return null;
  const ring =
    "relative grid size-10 place-items-center rounded-full border-2 text-[16px] transition-colors";

  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center gap-3">
      {pageList(page, total).map((entry, i) =>
        entry === "gap" ? (
          <span key={`gap-${i}`} className="text-[16px] text-muted">
            …
          </span>
        ) : (
          <Link
            key={entry}
            href={hrefFor(entry)}
            aria-current={entry === page ? "page" : undefined}
            className={`${ring} ${
              entry === page
                ? "border-surface bg-surface text-muted"
                : "border-brand-blue text-brand-blue hover:bg-brand-soft"
            }`}
          >
            {entry}
            <LinkPending />
          </Link>
        ),
      )}
      {page < total ? (
        <Link href={hrefFor(page + 1)} aria-label="Next page" className="relative grid size-10 place-items-center text-[20px] text-brand-blue">
          →
          <LinkPending />
        </Link>
      ) : null}
    </nav>
  );
}
