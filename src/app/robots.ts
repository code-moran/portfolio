import type { MetadataRoute } from "next";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { getSiteUrl } from "@/lib/seo";

const DISALLOWED_PATHS = ["/admin", "/admin/", "/api", "/api/"];

export default async function robots(): Promise<MetadataRoute.Robots> {
  const content = await getPortfolioContent();
  const baseUrl = getSiteUrl(content.site.url);

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: ["Googlebot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Applebot"],
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
