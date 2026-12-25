import type { MetadataRoute } from "next";
import { getPublishedPosts, STARTER_BLOG_POSTS } from "@/lib/blog";
import { getPortfolioContent, getPortfolioLastModified } from "@/lib/portfolio-content";
import { getProjectSlug } from "@/lib/projects";
import { getSiteUrl } from "@/lib/seo";

const UTILITIES_LAST_MODIFIED = new Date("2026-12-25T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [content, homeLastModified] = await Promise.all([
    getPortfolioContent(),
    getPortfolioLastModified(),
  ]);
  const baseUrl = getSiteUrl(content.site.url);
  const publishedPosts = getPublishedPosts(content.posts ?? STARTER_BLOG_POSTS);

  const staticRoutes: Array<{ path: string; lastModified: Date }> = [
    { path: "", lastModified: homeLastModified },
    { path: "/blog", lastModified: homeLastModified },
    { path: "/utilities", lastModified: UTILITIES_LAST_MODIFIED },
    { path: "/utilities/paye-calculator", lastModified: UTILITIES_LAST_MODIFIED },
    { path: "/utilities/compound-interest-calculator", lastModified: UTILITIES_LAST_MODIFIED },
    { path: "/utilities/loan-calculator", lastModified: UTILITIES_LAST_MODIFIED },
    { path: "/utilities/vat-calculator", lastModified: UTILITIES_LAST_MODIFIED },
    { path: "/utilities/project-estimator", lastModified: UTILITIES_LAST_MODIFIED },
  ];

  const projectRoutes = content.projects.map((project) => ({
    path: `/projects/${getProjectSlug(project)}`,
    lastModified: homeLastModified,
  }));

  const blogRoutes = publishedPosts.map((post) => ({
    path: `/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt || post.publishedAt),
  }));

  return [...staticRoutes, ...projectRoutes, ...blogRoutes].map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: route.lastModified,
  }));
}
