import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import BlogListClient from "@/components/blog/BlogListClient";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import { getPublishedPosts, STARTER_BLOG_POSTS } from "@/lib/blog";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { absoluteUrl, buildBreadcrumbJsonLd, buildPageMetadata, getSiteUrl, serializeJsonLd } from "@/lib/seo";

const pageTitle = "Blog";
const pageDescription =
  "Practical essays and technical guides on systems development, full-stack web engineering, and Kenya payroll & finance tools by Titus Njiru.";
const pagePath = "/blog";

export const metadata: Metadata = buildPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: pagePath,
  useRouteOgImage: true,
  keywords: [
    "Titus Njiru blog",
    "software engineering Kenya",
    "Next.js architecture",
    "Kenya PAYE guide",
    "systems development consulting",
  ],
});

export default async function BlogPage() {
  const content = await getPortfolioContent();
  const posts = getPublishedPosts(content.posts ?? STARTER_BLOG_POSTS);
  const baseUrl = getSiteUrl(content.site.url);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Blog", path: pagePath },
    ],
    content.site.url,
  );

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${absoluteUrl(pagePath, content.site.url)}#blog`,
    name: `${content.profile.name} — Blog`,
    description: pageDescription,
    url: absoluteUrl(pagePath, content.site.url),
    inLanguage: "en-US",
    publisher: { "@id": `${baseUrl}/#person` },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt || post.subtitle,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      url: absoluteUrl(`/blog/${post.slug}`, content.site.url),
    })),
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogJsonLd) }}
      />

      <Navigation profile={content.profile} />

      <main id="main-content">
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-white pt-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-grid-subtle [mask-image:radial-gradient(ellipse_at_top_right,black_25%,transparent_75%)]"
          />
          <div className="relative mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
                <li className="inline-flex items-center gap-1.5">
                  <Link href="/" className="text-cyan-700 transition-colors hover:text-cyan-900">
                    Home
                  </Link>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <ChevronRight size={14} className="text-slate-400" aria-hidden />
                  <span aria-current="page" className="font-semibold text-slate-900">
                    Blog
                  </span>
                </li>
              </ol>
            </nav>

            <p className="section-kicker mt-3">Writing &amp; Notes</p>
            <h1 className="mt-1.5 max-w-3xl text-balance text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Practical writing on software systems, architecture, and Kenya finance.
            </h1>
            <p className="mt-2.5 max-w-2xl text-pretty text-sm leading-6 text-slate-600 sm:text-base">
              Deep dives, engineering trade-offs, and clear guides from building production web, mobile, and data
              products.
            </p>
          </div>
        </section>

        <section className="px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <BlogListClient posts={posts} authorName={content.profile.name} />
          </div>
        </section>
      </main>

      <Footer profile={content.profile} footer={content.footer} />
    </div>
  );
}
