import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, ChevronRight, Clock, Mail } from "lucide-react";
import BlogBlockRenderer from "@/components/blog/BlogBlockRenderer";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import {
  countPostWords,
  estimateReadingTimeMinutes,
  findPostBySlug,
  formatPostDate,
  getPublishedPosts,
  STARTER_BLOG_POSTS,
} from "@/lib/blog";
import { getCloudinarySrcSet, getOptimizedImageUrl } from "@/lib/cloudinary";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { absoluteUrl, buildBreadcrumbJsonLd, buildPageMetadata, getSiteUrl, serializeJsonLd } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const content = await getPortfolioContent();
  const posts = getPublishedPosts(content.posts ?? STARTER_BLOG_POSTS);
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const content = await getPortfolioContent();
  const post = findPostBySlug(content.posts ?? STARTER_BLOG_POSTS, slug);

  if (!post || post.status !== "published") {
    return buildPageMetadata({
      title: "Article not found",
      description: "The requested article could not be found.",
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: post.title,
    description: post.excerpt || post.subtitle,
    path: `/blog/${post.slug}`,
    useRouteOgImage: true,
    siteName: content.site.name,
    keywords: [post.category, ...post.tags, content.profile.name],
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const content = await getPortfolioContent();
  const allPosts = getPublishedPosts(content.posts ?? STARTER_BLOG_POSTS);
  const post = findPostBySlug(allPosts, slug);

  if (!post || post.status !== "published") {
    notFound();
  }

  const postPath = `/blog/${post.slug}`;
  const baseUrl = getSiteUrl(content.site.url);
  const readMinutes = estimateReadingTimeMinutes(post.blocks);
  const wordCount = countPostWords(post.blocks);
  const related = allPosts.filter((item) => item.id !== post.id).slice(0, 2);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
      { name: post.title, path: postPath },
    ],
    content.site.url,
  );

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${absoluteUrl(postPath, content.site.url)}#article`,
    headline: post.title,
    description: post.excerpt || post.subtitle,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    wordCount,
    articleSection: post.category,
    keywords: post.tags.join(", "),
    inLanguage: "en-US",
    url: absoluteUrl(postPath, content.site.url),
    mainEntityOfPage: absoluteUrl(postPath, content.site.url),
    ...(post.coverImage ? { image: absoluteUrl(post.coverImage, content.site.url) } : {}),
    author: { "@id": `${baseUrl}/#person` },
    publisher: { "@id": `${baseUrl}/#person` },
    isPartOf: { "@id": `${baseUrl}/#website` },
  };

  return (
    <div className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }}
      />

      <Navigation profile={content.profile} />

      <main id="main-content" className="pt-16">
        <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
              <li className="inline-flex items-center gap-1.5">
                <Link href="/" className="text-cyan-700 hover:text-cyan-900">
                  Home
                </Link>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ChevronRight size={14} className="text-slate-400" aria-hidden />
                <Link href="/blog" className="text-cyan-700 hover:text-cyan-900">
                  Blog
                </Link>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ChevronRight size={14} className="text-slate-400" aria-hidden />
                <span aria-current="page" className="truncate font-semibold text-slate-900">
                  {post.category}
                </span>
              </li>
            </ol>
          </nav>

          {/* Header */}
          <header className="mt-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full border border-cyan-200/80 bg-cyan-50 px-3 py-1 font-semibold text-cyan-900">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-slate-500">
                <Calendar size={12} aria-hidden />
                {formatPostDate(post.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-slate-500">
                <Clock size={12} aria-hidden />
                {readMinutes} min read
              </span>
            </div>

            <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl sm:leading-[1.12]">
              {post.title}
            </h1>

            {post.subtitle && (
              <p className="mt-4 text-pretty text-lg leading-8 text-slate-500 sm:text-xl">{post.subtitle}</p>
            )}

            <div className="mt-6 flex items-center justify-between gap-4 border-y border-slate-100 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-950 font-mono text-xs font-bold text-cyan-300">
                  TN
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-950">{content.profile.name}</p>
                  <p className="text-xs text-slate-500">
                    {content.profile.role} · {content.profile.location}
                  </p>
                </div>
              </div>

              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950"
              >
                <ArrowLeft size={14} aria-hidden />
                All stories
              </Link>
            </div>
          </header>

          {/* Cover Image */}
          {post.coverImage && (
            <figure className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getOptimizedImageUrl(post.coverImage, { width: 1400 })}
                srcSet={getCloudinarySrcSet(post.coverImage, [480, 768, 1080, 1440])}
                sizes="(max-width: 768px) 100vw, 768px"
                alt={post.title}
                fetchPriority="high"
                decoding="async"
                className="max-h-[460px] w-full object-cover"
              />
            </figure>
          )}

          {/* Body */}
          <div className="mt-8">
            <BlogBlockRenderer blocks={post.blocks} />
          </div>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2 border-t border-slate-100 pt-6">
              {post.tags.map((tag) => (
                <span key={tag} className="pill">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Author CTA */}
          <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-cyan-700">
              Need help with a project?
            </p>
            <h2 className="mt-2 text-lg font-bold text-slate-950">
              Work with {content.profile.name}
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">{content.contact.body}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/#contact" className="btn-primary">
                <Mail size={15} aria-hidden />
                Start a conversation
              </Link>
              <Link href="/utilities" className="btn-secondary">
                Explore free calculators
              </Link>
            </div>
          </div>
        </article>

        {/* Related Stories */}
        {related.length > 0 && (
          <section className="border-t border-slate-200/80 bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold tracking-tight text-slate-950">More stories</h2>
                <Link href="/blog" className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-900">
                  View all
                  <ArrowRight size={13} aria-hidden />
                </Link>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {related.map((item) => (
                  <Link key={item.id} href={`/blog/${item.slug}`} className="panel-interactive block p-5">
                    <p className="font-mono text-[11px] font-semibold text-cyan-700">{item.category}</p>
                    <h3 className="mt-2 text-base font-bold text-slate-950">{item.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600">
                      {item.subtitle || item.excerpt}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer profile={content.profile} footer={content.footer} />
    </div>
  );
}
