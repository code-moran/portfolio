"use client";

import { ArrowRight, BookOpen, Calendar, Clock, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { estimateReadingTimeMinutes, formatPostDate } from "@/lib/blog";
import { getCloudinarySrcSet, getOptimizedImageUrl } from "@/lib/cloudinary";
import type { BlogPost } from "@/types/portfolio";

function getPlainStoryPreview(post: BlogPost) {
  const textBlocks = post.blocks
    .filter((b): b is Extract<BlogPost["blocks"][number], { type: "paragraph" }> => b.type === "paragraph" && Boolean(b.text.trim()))
    .slice(0, 2);

  if (textBlocks.length === 0) return "";

  return textBlocks
    .map((block) =>
      block.text
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
    )
    .join(" ");
}

export default function BlogListClient({
  posts,
  authorName,
}: {
  posts: BlogPost[];
  authorName: string;
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean)))],
    [posts],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== "All" && post.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.subtitle.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, query, selectedCategory]);

  if (posts.length === 0) {
    return (
      <div className="panel mx-auto max-w-2xl p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500">
          <BookOpen size={22} aria-hidden />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-950">Articles coming soon</h2>
        <p className="mt-2 text-sm text-slate-600">
          Notes on systems development, architecture, and Kenya fintech engineering will appear here once published.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Search + Category Pills */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search
            size={15}
            aria-hidden
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search articles, topics, or tags..."
            className="min-h-10 w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-base text-slate-950 shadow-2xs placeholder:text-slate-400 focus:border-cyan-700 sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter articles by category">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-slate-950 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Articles Feed */}
      {filtered.length === 0 ? (
        <div className="panel p-8 text-center">
          <p className="text-sm font-semibold text-slate-900">No matching articles</p>
          <p className="mt-1 text-xs text-slate-500">Try another keyword or clear the category filter.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((post, index) => {
            const readMins = estimateReadingTimeMinutes(post.blocks);
            const isHero = index === 0 && selectedCategory === "All" && !query.trim();

            const hasCover = Boolean(post.coverImage?.trim());
            const storyPreview = !hasCover ? getPlainStoryPreview(post) : "";

            return (
              <article
                key={post.id}
                className={`panel-interactive group flex flex-col overflow-hidden ${
                  isHero
                    ? hasCover
                      ? "md:col-span-2 md:grid md:grid-cols-[1.15fr_0.85fr]"
                      : "md:col-span-2"
                    : ""
                }`}
              >
                {hasCover && (
                  <Link
                    href={`/blog/${post.slug}`}
                    className={`relative block overflow-hidden bg-slate-100 ${
                      isHero ? "h-56 md:h-full md:order-2" : "h-48 border-b border-slate-200/80"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getOptimizedImageUrl(post.coverImage!, { width: isHero ? 1200 : 800 })}
                      srcSet={getCloudinarySrcSet(post.coverImage!, [480, 768, 1080])}
                      sizes={isHero ? "(max-width: 768px) 100vw, 45vw" : "(max-width: 768px) 100vw, 50vw"}
                      alt={post.title}
                      loading={isHero ? "eager" : "lazy"}
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                )}

                <div className={`flex flex-1 flex-col justify-between p-6 ${isHero ? "sm:p-8 md:order-1" : ""}`}>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full border border-cyan-200/80 bg-cyan-50 px-2.5 py-0.5 font-semibold text-cyan-900">
                        {post.category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-slate-500">
                        <Calendar size={12} aria-hidden />
                        {formatPostDate(post.publishedAt)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-slate-500">
                        <Clock size={12} aria-hidden />
                        {readMins} min read
                      </span>
                    </div>

                    <h2
                      className={`mt-3 font-bold tracking-tight text-slate-950 ${
                        isHero ? "text-2xl sm:text-3xl" : "text-xl"
                      }`}
                    >
                      <Link href={`/blog/${post.slug}`} className="transition-colors hover:text-cyan-800">
                        {post.title}
                      </Link>
                    </h2>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                      {post.subtitle || post.excerpt}
                    </p>

                    {storyPreview && storyPreview !== (post.subtitle || post.excerpt) && (
                      <div className="relative mt-3">
                        <p
                          className={`text-sm leading-7 text-slate-600 ${
                            isHero ? "line-clamp-4" : "line-clamp-6"
                          }`}
                        >
                          {storyPreview}
                        </p>
                        <div
                          aria-hidden
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white via-white/75 to-transparent"
                        />
                      </div>
                    )}

                    {!hasCover && post.tags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {post.tags.slice(0, isHero ? 5 : 4).map((tag) => (
                          <span key={tag} className="pill">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium text-slate-500">By {authorName}</span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-700 transition-colors hover:text-cyan-900"
                    >
                      <span>{storyPreview ? "Continue reading" : "Read story"}</span>
                      <ArrowRight size={14} aria-hidden />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
