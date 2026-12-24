"use client";

import {
  Copy,
  ExternalLink,
  FileText,
  Globe,
  PenLine,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  createBlockId,
  estimateReadingTimeMinutes,
  formatPostDate,
  STARTER_BLOG_POSTS,
} from "@/lib/blog";
import type { BlogPost } from "@/types/portfolio";
import { SectionCard } from "./AdminFields";
import { ConfirmDialog, UndoToast } from "./CrudPrimitives";
import MediumBlogEditor from "./MediumBlogEditor";

type StatusFilter = "all" | "published" | "draft";

export default function BlogManager({
  posts,
  authorName,
  onChange,
}: {
  posts: BlogPost[];
  authorName: string;
  onChange: (nextPosts: BlogPost[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<{ posts: BlogPost[]; message: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...posts]
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
      .filter((post) => {
        if (statusFilter !== "all" && post.status !== statusFilter) return false;
        if (!q) return true;
        return (
          post.title.toLowerCase().includes(q) ||
          post.subtitle.toLowerCase().includes(q) ||
          post.category.toLowerCase().includes(q) ||
          post.tags.some((t) => t.toLowerCase().includes(q))
        );
      });
  }, [posts, query, statusFilter]);

  function openNewStory() {
    const now = new Date().toISOString();
    setEditingPost({
      id: `post_${Date.now().toString(36)}`,
      slug: "",
      title: "",
      subtitle: "",
      excerpt: "",
      coverImage: "",
      category: "Engineering",
      tags: [],
      status: "draft",
      publishedAt: now,
      updatedAt: now,
      blocks: [{ id: createBlockId(), type: "paragraph", text: "" }],
    });
  }

  function handleSaveStory(saved: BlogPost) {
    const exists = posts.some((p) => p.id === saved.id);
    const next = exists
      ? posts.map((p) => (p.id === saved.id ? saved : p))
      : [saved, ...posts];
    setUndoSnapshot({
      posts,
      message: `${saved.status === "published" ? "Published" : "Saved draft"} "${saved.title}".`,
    });
    onChange(next);
    setEditingPost(null);
  }

  function toggleStatus(post: BlogPost) {
    const nextStatus = post.status === "published" ? "draft" : "published";
    setUndoSnapshot({
      posts,
      message: `${nextStatus === "published" ? "Published" : "Moved to drafts"} "${post.title}".`,
    });
    onChange(
      posts.map((item) =>
        item.id === post.id ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() } : item,
      ),
    );
  }

  function duplicatePost(post: BlogPost) {
    const now = new Date().toISOString();
    const copy: BlogPost = {
      ...post,
      id: `post_${Date.now().toString(36)}`,
      slug: `${post.slug}-copy`,
      title: `${post.title} (Copy)`,
      status: "draft",
      updatedAt: now,
      blocks: post.blocks.map((b) => ({ ...b, id: createBlockId() })),
    };
    setUndoSnapshot({ posts, message: `Duplicated "${post.title}".` });
    onChange([copy, ...posts]);
  }

  function confirmDelete() {
    if (!pendingDeleteId) return;
    const removed = posts.find((p) => p.id === pendingDeleteId);
    setUndoSnapshot({ posts, message: `Deleted "${removed?.title ?? "story"}".` });
    onChange(posts.filter((p) => p.id !== pendingDeleteId));
    setPendingDeleteId(null);
  }

  function loadStarterPosts() {
    const existingSlugs = new Set(posts.map((p) => p.slug));
    const additions = STARTER_BLOG_POSTS.filter((p) => !existingSlugs.has(p.slug));
    if (additions.length === 0) return;
    setUndoSnapshot({ posts, message: `Added ${additions.length} starter article(s).` });
    onChange([...additions, ...posts]);
  }

  const publishedCount = posts.filter((p) => p.status === "published").length;
  const draftCount = posts.length - publishedCount;

  return (
    <>
      <SectionCard
        title={`Blog Stories (${posts.length})`}
        description={`${publishedCount} published · ${draftCount} draft(s). Write in the distraction-free Medium-style editor.`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            {posts.length === 0 && (
              <button
                type="button"
                onClick={loadStarterPosts}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
              >
                <Sparkles size={13} aria-hidden />
                Load starter posts
              </button>
            )}
            <button
              type="button"
              onClick={openNewStory}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800"
            >
              <Plus size={14} aria-hidden />
              Write a story
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              size={15}
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search stories by title, category, or tag..."
              className="min-h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white"
            />
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
            {(
              [
                { id: "all", label: "All" },
                { id: "published", label: "Published" },
                { id: "draft", label: "Drafts" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                  statusFilter === tab.id ? "bg-slate-950 text-white" : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-12 text-center">
            <div className="rounded-xl border border-slate-200 bg-white p-3 text-slate-500 shadow-2xs">
              <FileText size={22} aria-hidden />
            </div>
            <p className="mt-3 text-sm font-bold text-slate-900">
              {posts.length === 0 ? "No blog stories yet" : "No stories match your filter"}
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              {posts.length === 0
                ? "Start writing in the Medium-style editor or load starter posts to preview your blog."
                : "Try clearing your search or status filter."}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {posts.length === 0 && (
                <button
                  type="button"
                  onClick={loadStarterPosts}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Load starter posts
                </button>
              )}
              <button
                type="button"
                onClick={openNewStory}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus size={14} aria-hidden />
                Write a story
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200/90 bg-white">
            {filtered.map((post) => {
              const readMins = estimateReadingTimeMinutes(post.blocks);
              return (
                <div
                  key={post.id}
                  className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
                >
                  <button
                    type="button"
                    onClick={() => setEditingPost(post)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                          post.status === "published"
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {post.status}
                      </span>
                      <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-[11px] font-medium text-cyan-800">
                        {post.category}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {formatPostDate(post.publishedAt)} · {readMins} min read
                      </span>
                    </div>
                    <p className="mt-1.5 truncate text-base font-bold text-slate-950 hover:text-cyan-800">
                      {post.title}
                    </p>
                    {post.subtitle && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{post.subtitle}</p>
                    )}
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingPost(post)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <PenLine size={12} aria-hidden />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleStatus(post)}
                      title={post.status === "published" ? "Unpublish to draft" : "Publish"}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Globe size={12} aria-hidden />
                      {post.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    {post.status === "published" && (
                      <a
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open live article"
                        aria-label={`Open ${post.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800"
                      >
                        <ExternalLink size={14} aria-hidden />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => duplicatePost(post)}
                      title="Duplicate story"
                      aria-label={`Duplicate ${post.title}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800"
                    >
                      <Copy size={14} aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(post.id)}
                      title="Delete story"
                      aria-label={`Delete ${post.title}`}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 size={14} aria-hidden />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {editingPost && (
        <MediumBlogEditor
          post={editingPost}
          authorName={authorName}
          onCancel={() => setEditingPost(null)}
          onSave={handleSaveStory}
        />
      )}

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete this blog story?"
        description="You can undo immediately after deleting, or discard changes before publishing."
        confirmLabel="Delete story"
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={confirmDelete}
      />

      <UndoToast
        message={undoSnapshot?.message ?? null}
        onUndo={
          undoSnapshot
            ? () => {
                onChange(undoSnapshot.posts);
                setUndoSnapshot(null);
              }
            : undefined
        }
        onDismiss={() => setUndoSnapshot(null)}
      />
    </>
  );
}
