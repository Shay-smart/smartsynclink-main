import type { Metadata } from "next";
import { PageShell } from "@/components/builder/render";
import { getBlocks, getGlobal, getLayout } from "@/lib/builder/store";
import { listPosts } from "@/lib/posts";

export const revalidate = 60;

type BlogPageProps = {
  searchParams: Promise<{ tag?: string | string[]; page?: string | string[]; q?: string | string[] }>;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

const blogMetadata: Metadata = {
  title: "Blog — SmartSyncLink",
  description:
    "Practical insights on AI, automation, lead generation and follow-up for service businesses.",
};

export async function generateMetadata({ searchParams }: BlogPageProps): Promise<Metadata> {
  const params = await searchParams;
  if (firstValue(params.tag)?.trim() || firstValue(params.q)?.trim()) {
    return { ...blogMetadata, robots: { index: false, follow: true } };
  }

  const page = Number(firstValue(params.page));
  return {
    ...blogMetadata,
    alternates: {
      canonical: Number.isSafeInteger(page) && page > 1 ? `/blog?page=${page}` : "/blog",
    },
  };
}

/** The blog index layout; the listing section reads the posts and the query string passed in here. */
export default async function BlogPage({ searchParams }: BlogPageProps) {
  const [params, layout, blocks, global, posts] = await Promise.all([
    searchParams,
    getLayout("blog", "published"),
    getBlocks("published"),
    getGlobal("published"),
    listPosts(),
  ]);

  return (
    <PageShell
      layout={layout}
      blocks={blocks}
      global={global}
      ctx={{
        pageKey: "blog",
        blog: {
          posts,
          searchParams: { tag: firstValue(params.tag)?.trim(), page: firstValue(params.page), q: firstValue(params.q) },
        },
        newsletter: global.footer.newsletter,
      }}
    />
  );
}
