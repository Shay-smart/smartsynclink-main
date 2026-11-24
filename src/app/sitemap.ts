import type { MetadataRoute } from "next";
import { listIndustries } from "@/lib/industries";
import { listPosts } from "@/lib/posts";
import { listServices } from "@/lib/services";
import { SITE_URL } from "@/lib/site-url";

export const revalidate = 300;

const PAGE_PATHS = [
  "/",
  "/solutions",
  "/services",
  "/blog",
  "/portfolio",
  "/pricing-table",
  "/transparent-pricing",
  "/privacy-policy",
  "/terms-and-conditions",
  "/cookie-policy",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [industries, posts, services] = await Promise.all([
    listIndustries(),
    listPosts(),
    listServices(),
  ]);

  return [
    ...PAGE_PATHS.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...industries.map(({ slug, updated_at }) => ({
      url: `${SITE_URL}/industries/${slug}`,
      lastModified: updated_at,
    })),
    ...posts.map(({ slug, updated_at }) => ({
      url: `${SITE_URL}/blog/${slug}`,
      lastModified: updated_at,
    })),
    ...services.map(({ slug, updated_at }) => ({
      url: `${SITE_URL}/solutions/${slug}`,
      lastModified: updated_at,
    })),
  ];
}
