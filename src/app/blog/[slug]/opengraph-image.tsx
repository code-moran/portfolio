import { findPostBySlug, getPublishedPosts, STARTER_BLOG_POSTS } from "@/lib/blog";
import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/og-card";
import { getPortfolioContent } from "@/lib/portfolio-content";

export const alt = "Article — Titus Njiru";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = await getPortfolioContent();
  const post = findPostBySlug(getPublishedPosts(content.posts ?? STARTER_BLOG_POSTS), slug);

  if (!post) {
    return renderOgCard({
      kicker: "Blog",
      title: content.profile.name,
      subtitle: content.site.description,
      footerRight: "titusnjiru.dev/blog",
    });
  }

  return renderOgCard({
    kicker: `Blog · ${post.category}`,
    title: post.title,
    subtitle: post.subtitle || post.excerpt,
    footerLeft: content.profile.name,
    footerRight: `titusnjiru.dev/blog/${post.slug}`,
  });
}
