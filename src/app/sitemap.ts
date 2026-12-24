import type { MetadataRoute } from "next";
import { getPortfolioContent, getPortfolioLastModified } from "@/lib/portfolio-content";
import { getProjectSlug } from "@/lib/projects";
import { getSiteUrl } from "@/lib/seo";

const UTILITIES_LAST_MODIFIED = new Date("2026-12-21T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [content, homeLastModified] = await Promise.all([
    getPortfolioContent(),
    getPortfolioLastModified(),
  ]);
  const baseUrl = getSiteUrl(content.site.url);

  const staticRoutes: Array<{ path: string; lastModified: Date }> = [
    { path: "", lastModified: homeLastModified },
    { path: "/utilities", lastModified: UTILITIES_LAST_MODIFIED },
    { path: "/utilities/paye-calculator", lastModified: UTILITIES_LAST_MODIFIED },
    { path: "/utilities/compound-interest-calculator", lastModified: UTILITIES_LAST_MODIFIED },
  ];

  const projectRoutes = content.projects.map((project) => ({
    path: `/projects/${getProjectSlug(project)}`,
    lastModified: homeLastModified,
  }));

  return [...staticRoutes, ...projectRoutes].map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: route.lastModified,
  }));
}
