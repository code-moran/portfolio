"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bold,
  Code,
  Code2,
  Eye,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  PenLine,
  Plus,
  Quote,
  Redo2,
  SlidersHorizontal,
  Trash2,
  Type,
  Undo2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import BlogBlockRenderer from "@/components/blog/BlogBlockRenderer";
import { countPostWords, createBlockId, estimateReadingTimeMinutes, formatPostDate, slugifyBlogTitle } from "@/lib/blog";
import type { BlogBlock, BlogPost } from "@/types/portfolio";
import { TagInput, TextAreaField, TextField } from "./AdminFields";
import { SlideOver } from "./CrudPrimitives";
import ImageUploadField from "./ImageUploadField";
import RichEditable, { applyLiveFormatToSelection, htmlToMarkdown } from "./RichEditable";

type InsertType = BlogBlock["type"] | "ordered-list";

const INSERT_ACTIONS: Array<{ type: InsertType; label: string; icon: typeof Type }> = [
  { type: "paragraph", label: "Text", icon: Type },
  { type: "heading", label: "H2", icon: Heading2 },
  { type: "subheading", label: "H3", icon: Heading3 },
  { type: "quote", label: "Quote", icon: Quote },
  { type: "list", label: "Bullets", icon: List },
  { type: "ordered-list", label: "Numbered", icon: ListOrdered },
  { type: "code", label: "Code", icon: Code2 },
  { type: "image", label: "Image", icon: ImageIcon },
  { type: "divider", label: "Divider", icon: Minus },
];

function createBlock(type: InsertType): BlogBlock {
  const id = createBlockId();
  switch (type) {
    case "heading":
      return { id, type: "heading", text: "" };
    case "subheading":
      return { id, type: "subheading", text: "" };
    case "quote":
      return { id, type: "quote", text: "", attribution: "" };
    case "code":
      return { id, type: "code", language: "typescript", code: "" };
    case "list":
      return { id, type: "list", ordered: false, items: [""] };
    case "ordered-list":
      return { id, type: "list", ordered: true, items: [""] };
    case "image":
      return { id, type: "image", url: "", caption: "" };
    case "divider":
      return { id, type: "divider" };
    case "paragraph":
    default:
      return { id, type: "paragraph", text: "" };
  }
}

const MAX_HISTORY = 50;

export default function MediumBlogEditor({
  post,
  authorName,
  onCancel,
  onSave,
}: {
  post: BlogPost;
  authorName: string;
  onCancel: () => void;
  onSave: (nextPost: BlogPost) => void;
}) {
  const [history, setHistory] = useState<{ past: BlogPost[]; present: BlogPost; future: BlogPost[] }>(() => ({
    past: [],
    present: {
      ...post,
      blocks: post.blocks.length > 0 ? post.blocks : [createBlock("paragraph")],
    },
    future: [],
  }));
  const draft = history.present;
  const lastEditMetaRef = useRef<{ key: string; time: number }>({ key: "", time: 0 });

  const commitDraft = useCallback(
    (updater: BlogPost | ((prev: BlogPost) => BlogPost), coalesceKey?: string) => {
      const now = Date.now();
      const shouldCoalesce =
        Boolean(coalesceKey) &&
        lastEditMetaRef.current.key === coalesceKey &&
        now - lastEditMetaRef.current.time < 700;

      lastEditMetaRef.current = { key: coalesceKey ?? "", time: now };

      setHistory((prev) => {
        const nextPresent = typeof updater === "function" ? updater(prev.present) : updater;
        if (nextPresent === prev.present) return prev;
        if (shouldCoalesce) {
          return {
            past: prev.past,
            present: nextPresent,
            future: [],
          };
        }
        return {
          past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.present],
          present: nextPresent,
          future: [],
        };
      });
    },
    [],
  );

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const undo = useCallback(() => {
    lastEditMetaRef.current = { key: "", time: 0 };
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [prev.present, ...prev.future.slice(0, MAX_HISTORY - 1)],
      };
    });
  }, []);

  const redo = useCallback(() => {
    lastEditMetaRef.current = { key: "", time: 0 };
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      return {
        past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.present],
        present: next,
        future: prev.future.slice(1),
      };
    });
  }, []);

  const [mode, setMode] = useState<"write" | "preview">("write");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [openMenuBlockId, setOpenMenuBlockId] = useState<string | null>(null);
  const [bottomMenuOpen, setBottomMenuOpen] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(post.slug));
  const focusBlockRef = useRef<string | null>(null);

  // Highlight-to-format floating bubble state (tracks live DOM selection)
  const [bubblePos, setBubblePos] = useState<{ top: number; left: number } | null>(null);
  const [linkPromptOpen, setLinkPromptOpen] = useState(false);
  const [linkUrlDraft, setLinkUrlDraft] = useState("");
  const savedRangeRef = useRef<Range | null>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const isPointerSelectingRef = useRef(false);

  const wordCount = useMemo(() => countPostWords(draft.blocks), [draft.blocks]);
  const readingMinutes = useMemo(() => estimateReadingTimeMinutes(draft.blocks), [draft.blocks]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey)) return;
      const key = event.key.toLowerCase();
      if (key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if ((key === "z" && event.shiftKey) || key === "y") {
        event.preventDefault();
        redo();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  useEffect(() => {
    if (!focusBlockRef.current) return;
    const el = document.querySelector<HTMLElement>(`[data-block-input="${focusBlockRef.current}"]`);
    if (el) {
      el.focus();
      focusBlockRef.current = null;
    }
  }, [draft.blocks]);

  function updateTitle(title: string) {
    commitDraft(
      (prev) => ({
        ...prev,
        title,
        slug: slugTouched ? prev.slug : slugifyBlogTitle(title),
      }),
      "title",
    );
  }

  function updateBlock(index: number, nextBlock: BlogBlock, coalesceKey?: string) {
    commitDraft(
      (prev) => ({
        ...prev,
        blocks: prev.blocks.map((b, idx) => (idx === index ? nextBlock : b)),
      }),
      coalesceKey,
    );
  }

  function insertBlockAfter(index: number, type: InsertType) {
    const newBlock = createBlock(type);
    commitDraft((prev) => {
      const next = [...prev.blocks];
      next.splice(index + 1, 0, newBlock);
      return { ...prev, blocks: next };
    });
    setOpenMenuBlockId(null);
    focusBlockRef.current = newBlock.id;
  }

  function replaceBlockType(index: number, type: InsertType) {
    const existing = draft.blocks[index];
    const currentText =
      existing.type === "paragraph" ||
      existing.type === "heading" ||
      existing.type === "subheading" ||
      existing.type === "quote"
        ? existing.text
        : "";
    const fresh = createBlock(type);
    if (
      currentText &&
      (fresh.type === "paragraph" || fresh.type === "heading" || fresh.type === "subheading" || fresh.type === "quote")
    ) {
      fresh.text = currentText;
    }
    updateBlock(index, fresh);
    setOpenMenuBlockId(null);
    focusBlockRef.current = fresh.id;
  }

  function removeBlock(index: number) {
    if (draft.blocks.length <= 1) {
      updateBlock(0, createBlock("paragraph"));
      return;
    }
    const prevBlockId = draft.blocks[Math.max(0, index - 1)]?.id ?? null;
    commitDraft((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((_, idx) => idx !== index),
    }));
    focusBlockRef.current = prevBlockId;
  }

  useEffect(() => {
    if (mode !== "write") {
      return;
    }

    function syncSelectionBubble() {
      if (linkPromptOpen || isPointerSelectingRef.current) return;
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed || !selection.toString().trim()) {
        setBubblePos(null);
        return;
      }

      const range = selection.getRangeAt(0);
      const node = range.commonAncestorContainer;
      const el = node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
      const editableRoot = el?.closest<HTMLElement>("[data-rich-editable='true']");
      if (!editableRoot) {
        setBubblePos(null);
        return;
      }

      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      savedRangeRef.current = range.cloneRange();
      setBubblePos({
        top: Math.max(68, rect.top - 48),
        left: Math.min(window.innerWidth - 150, Math.max(150, rect.left + rect.width / 2)),
      });
    }

    function onPointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node | null;
      if (bubbleRef.current && target && bubbleRef.current.contains(target)) {
        return;
      }
      isPointerSelectingRef.current = true;
      setBubblePos(null);
      setLinkPromptOpen(false);
    }

    function onPointerUp() {
      if (!isPointerSelectingRef.current) return;
      isPointerSelectingRef.current = false;
      window.requestAnimationFrame(syncSelectionBubble);
    }

    function onKeyUp(event: KeyboardEvent) {
      if (event.shiftKey || event.key === "Shift" || (event.ctrlKey && event.key.toLowerCase() === "a")) {
        syncSelectionBubble();
      }
    }

    function onSelectionChange() {
      if (linkPromptOpen || isPointerSelectingRef.current) return;
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !selection.toString().trim()) {
        setBubblePos(null);
      }
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("mouseup", onPointerUp);
    document.addEventListener("touchstart", onPointerDown, { passive: true });
    document.addEventListener("touchend", onPointerUp);
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("selectionchange", onSelectionChange);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("mouseup", onPointerUp);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("touchend", onPointerUp);
      document.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("selectionchange", onSelectionChange);
    };
  }, [mode, linkPromptOpen]);

  function applyInlineFormat(format: "bold" | "italic" | "code" | "link", url?: string) {
    // Restore saved selection range if focus moved into the link URL input
    if (savedRangeRef.current) {
      const sel = window.getSelection();
      if (sel && (sel.isCollapsed || format === "link")) {
        sel.removeAllRanges();
        sel.addRange(savedRangeRef.current);
      }
    }

    const editableRoot = applyLiveFormatToSelection(format, url);
    if (editableRoot) {
      const blockAttr = editableRoot.getAttribute("data-block-input") ?? "";
      const nextMd = htmlToMarkdown(editableRoot);

      // Sync the formatted HTML back into the matching block in state
      commitDraft((prev) => ({
        ...prev,
        blocks: prev.blocks.map((block) => {
          if (block.id === blockAttr) {
            if (
              block.type === "paragraph" ||
              block.type === "heading" ||
              block.type === "subheading" ||
              block.type === "quote"
            ) {
              return { ...block, text: nextMd };
            }
            if (block.type === "list") {
              return { ...block, items: block.items.map((item, idx) => (idx === 0 ? nextMd : item)) };
            }
          }
          if (block.type === "list" && blockAttr.startsWith(`${block.id}-`)) {
            const itemIdx = Number(blockAttr.slice(block.id.length + 1));
            if (Number.isInteger(itemIdx)) {
              return { ...block, items: block.items.map((item, idx) => (idx === itemIdx ? nextMd : item)) };
            }
          }
          return block;
        }),
      }));
    }

    setBubblePos(null);
    setLinkPromptOpen(false);
    setLinkUrlDraft("");
    savedRangeRef.current = null;
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= draft.blocks.length) return;
    commitDraft((prev) => {
      const next = [...prev.blocks];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, blocks: next };
    });
  }

  function handleCommit(nextStatus: "draft" | "published") {
    const cleanTitle = draft.title.trim() || "Untitled Story";
    const cleanSlug = slugifyBlogTitle(draft.slug || cleanTitle) || `story-${Date.now().toString(36)}`;
    const firstParagraph = draft.blocks.find((b) => b.type === "paragraph" && b.text.trim());
    const fallbackExcerpt =
      draft.subtitle.trim() ||
      (firstParagraph && firstParagraph.type === "paragraph" ? firstParagraph.text.trim().slice(0, 160) : "");

    const now = new Date().toISOString();
    onSave({
      ...draft,
      title: cleanTitle,
      slug: cleanSlug,
      excerpt: draft.excerpt.trim() || fallbackExcerpt,
      category: draft.category.trim() || "Engineering",
      status: nextStatus,
      publishedAt: draft.publishedAt || now,
      updatedAt: now,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      {/* Minimal Medium-style Sticky Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950"
            >
              <ArrowLeft size={14} aria-hidden />
              <span className="hidden sm:inline">Posts</span>
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                    draft.status === "published"
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {draft.status}
                </span>
                <span className="truncate font-mono text-xs text-slate-400">
                  {readingMinutes} min read · {wordCount} words
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-0.5 rounded-full border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={undo}
                disabled={!canUndo}
                title="Undo (Ctrl+Z)"
                aria-label="Undo"
                className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-white hover:text-slate-950 disabled:opacity-35"
              >
                <Undo2 size={14} aria-hidden />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={!canRedo}
                title="Redo (Ctrl+Y)"
                aria-label="Redo"
                className="flex h-7 w-7 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-white hover:text-slate-950 disabled:opacity-35"
              >
                <Redo2 size={14} aria-hidden />
              </button>
            </div>

            <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setMode("write")}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold transition-colors ${
                  mode === "write" ? "bg-white text-slate-950 shadow-2xs" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <PenLine size={12} aria-hidden />
                <span className="hidden sm:inline">Write</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("preview")}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold transition-colors ${
                  mode === "preview" ? "bg-white text-slate-950 shadow-2xs" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Eye size={12} aria-hidden />
                <span className="hidden sm:inline">Preview</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Story settings"
              title="Story settings (SEO, slug, cover, tags)"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <SlidersHorizontal size={14} aria-hidden />
              <span className="hidden md:inline">Settings</span>
            </button>

            <button
              type="button"
              onClick={() => handleCommit("draft")}
              className="hidden min-h-9 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex sm:items-center"
            >
              Save draft
            </button>

            <button
              type="button"
              onClick={() => handleCommit("published")}
              className="inline-flex min-h-9 items-center rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
            >
              {draft.status === "published" ? "Update" : "Publish"}
            </button>
          </div>
        </div>
      </header>

      {/* Highlight-to-Format Floating Medium Bubble */}
      {mode === "write" && bubblePos && (
        <div
          ref={bubbleRef}
          style={{ top: bubblePos.top, left: bubblePos.left }}
          onMouseDown={(event) => {
            if (!linkPromptOpen) {
              event.preventDefault();
            }
          }}
          className="fixed z-50 -translate-x-1/2 rounded-xl border border-slate-800 bg-slate-950 px-1.5 py-1 text-white shadow-2xl"
        >
          {linkPromptOpen ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                applyInlineFormat("link", linkUrlDraft);
              }}
              className="flex items-center gap-1.5 px-1 py-0.5"
            >
              <input
                type="url"
                autoFocus
                value={linkUrlDraft}
                onChange={(event) => setLinkUrlDraft(event.target.value)}
                placeholder="https://..."
                className="w-48 rounded-lg bg-slate-900 px-2.5 py-1 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
              <button
                type="submit"
                className="rounded-lg bg-cyan-500 px-2.5 py-1 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setLinkPromptOpen(false);
                  setLinkUrlDraft("");
                }}
                aria-label="Cancel link"
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={13} aria-hidden />
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => applyInlineFormat("bold")}
                title="Bold"
                aria-label="Bold"
                className="rounded-lg p-1.5 text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
              >
                <Bold size={14} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => applyInlineFormat("italic")}
                title="Italic"
                aria-label="Italic"
                className="rounded-lg p-1.5 text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
              >
                <Italic size={14} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => applyInlineFormat("code")}
                title="Inline code"
                aria-label="Inline code"
                className="rounded-lg p-1.5 text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
              >
                <Code size={14} aria-hidden />
              </button>
              <div className="mx-0.5 h-4 w-px bg-slate-700" aria-hidden />
              <button
                type="button"
                onClick={() => setLinkPromptOpen(true)}
                title="Insert link"
                aria-label="Insert link"
                className="rounded-lg p-1.5 text-slate-200 transition-colors hover:bg-white/15 hover:text-white"
              >
                <Link2 size={14} aria-hidden />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Canvas */}
      <div className="flex-1 overflow-y-auto px-4 py-10 sm:px-6 sm:py-14">
        {mode === "preview" ? (
          <article className="mx-auto max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-cyan-800">
              <span className="rounded-full bg-cyan-50 px-3 py-1">{draft.category || "Article"}</span>
              <span className="font-mono text-slate-400">
                {formatPostDate(draft.publishedAt)} · {readingMinutes} min read
              </span>
            </div>

            <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl sm:leading-[1.12]">
              {draft.title || "Untitled Story"}
            </h1>

            {draft.subtitle && (
              <p className="mt-4 text-lg leading-8 text-slate-500 sm:text-xl">{draft.subtitle}</p>
            )}

            <div className="mt-6 flex items-center gap-3 border-y border-slate-100 py-4 text-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-950 font-mono text-xs font-bold text-cyan-300">
                TN
              </span>
              <div>
                <p className="font-semibold text-slate-950">{authorName}</p>
                <p className="text-xs text-slate-500">Preview mode</p>
              </div>
            </div>

            {draft.coverImage && (
              <div className="my-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={draft.coverImage} alt={draft.title} className="max-h-[440px] w-full object-cover" />
              </div>
            )}

            <div className="mt-8">
              <BlogBlockRenderer blocks={draft.blocks} />
            </div>
          </article>
        ) : (
          <div className="mx-auto max-w-3xl">
            {/* Optional Cover Image Banner */}
            {draft.coverImage ? (
              <div className="group relative mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={draft.coverImage} alt="Cover preview" className="max-h-72 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => commitDraft({ ...draft, coverImage: "" })}
                  className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-slate-950"
                >
                  <X size={13} aria-hidden />
                  Remove cover
                </button>
              </div>
            ) : (
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-slate-300 px-3 py-1 text-xs font-medium text-slate-500 transition-colors hover:border-slate-400 hover:text-slate-900"
                >
                  <ImageIcon size={13} aria-hidden />
                  Add cover image
                </button>
                <span className="text-xs text-slate-400">
                  Tip: Highlight any text to format (<strong className="font-semibold text-slate-500">Bold</strong>,{" "}
                  <em>Italic</em>, <code className="rounded bg-slate-100 px-1">Code</code>, Link)
                </span>
              </div>
            )}

            {/* Medium-style Borderless Title & Subtitle */}
            <AutoGrowTextarea
              value={draft.title}
              placeholder="Title"
              onChange={(event) => updateTitle(event.target.value)}
              className="w-full resize-none overflow-hidden whitespace-pre-wrap break-words border-0 bg-transparent p-0 font-display text-3xl font-bold tracking-tight text-slate-950 placeholder:text-slate-300 focus:ring-0 focus:ring-offset-0 sm:text-5xl sm:leading-[1.12]"
            />

            <AutoGrowTextarea
              value={draft.subtitle}
              placeholder="Write a compelling subtitle..."
              onChange={(event) => commitDraft({ ...draft, subtitle: event.target.value }, "subtitle")}
              className="mt-2 w-full resize-none overflow-hidden whitespace-pre-wrap break-words border-0 bg-transparent p-0 text-lg leading-7 text-slate-500 placeholder:text-slate-300 focus:ring-0 focus:ring-offset-0 sm:text-xl"
            />

            {/* Blocks */}
            <div className="mt-8 space-y-4">
              {draft.blocks.map((block, index) => {
                const menuOpen = openMenuBlockId === block.id;

                return (
                  <div key={block.id} className="group relative pl-10 sm:pl-12">
                    {/* Medium Signature '+' Gutter Button */}
                    <div
                      className={`absolute left-0 top-1 flex flex-col items-center gap-1 transition-opacity ${
                        menuOpen || (block.type === "paragraph" && block.text.trim() === "")
                          ? "opacity-100"
                          : "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setBottomMenuOpen(false);
                          setOpenMenuBlockId(menuOpen ? null : block.id);
                        }}
                        aria-label="Insert or change block"
                        className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                          menuOpen
                            ? "rotate-45 border-slate-950 bg-slate-950 text-white"
                            : "border-slate-300 bg-white text-slate-400 hover:border-slate-900 hover:text-slate-900"
                        }`}
                      >
                        <Plus size={15} aria-hidden />
                      </button>
                    </div>

                    {/* Inline Medium Insert Toolbar */}
                    {menuOpen && (
                      <div className="mb-3 flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                        <span className="px-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Insert below:
                        </span>
                        {INSERT_ACTIONS.map(({ type, label, icon: Icon }) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => {
                              const isCurrentEmptyParagraph =
                                block.type === "paragraph" && block.text.trim() === "";
                              if (isCurrentEmptyParagraph && type !== "paragraph") {
                                replaceBlockType(index, type);
                              } else {
                                insertBlockAfter(index, type);
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-900 hover:bg-slate-950 hover:text-white"
                          >
                            <Icon size={13} aria-hidden />
                            {label}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Block Content */}
                    <div className="relative">
                      {block.type === "paragraph" && (
                        <RichEditable
                          dataBlockInput={block.id}
                          value={block.text}
                          placeholder={index === 0 ? "Tell your story..." : "Continue writing..."}
                          onChange={(text) => updateBlock(index, { ...block, text }, `blk-${block.id}`)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" && !event.shiftKey) {
                              event.preventDefault();
                              insertBlockAfter(index, "paragraph");
                            } else if (event.key === "Backspace" && block.text === "" && draft.blocks.length > 1) {
                              event.preventDefault();
                              removeBlock(index);
                            }
                          }}
                          className="text-base leading-8 text-slate-800 sm:text-lg"
                        />
                      )}

                      {block.type === "heading" && (
                        <RichEditable
                          dataBlockInput={block.id}
                          value={block.text}
                          placeholder="Section heading (H2)"
                          onChange={(text) => updateBlock(index, { ...block, text }, `blk-${block.id}`)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" && !event.shiftKey) {
                              event.preventDefault();
                              insertBlockAfter(index, "paragraph");
                            }
                          }}
                          className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
                        />
                      )}

                      {block.type === "subheading" && (
                        <RichEditable
                          dataBlockInput={block.id}
                          value={block.text}
                          placeholder="Subheading (H3)"
                          onChange={(text) => updateBlock(index, { ...block, text }, `blk-${block.id}`)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" && !event.shiftKey) {
                              event.preventDefault();
                              insertBlockAfter(index, "paragraph");
                            }
                          }}
                          className="font-display text-xl font-bold tracking-tight text-slate-900"
                        />
                      )}

                      {block.type === "quote" && (
                        <div className="rounded-r-xl border-l-4 border-cyan-600 bg-slate-50/70 py-3 pl-4 pr-3">
                          <RichEditable
                            dataBlockInput={block.id}
                            value={block.text}
                            placeholder="Write a memorable quote or takeaway..."
                            onChange={(text) => updateBlock(index, { ...block, text }, `blk-${block.id}`)}
                            className="text-lg italic leading-7 text-slate-800"
                          />
                          <input
                            type="text"
                            value={block.attribution ?? ""}
                            placeholder="Attribution (optional)"
                            onChange={(event) => updateBlock(index, { ...block, attribution: event.target.value })}
                            className="mt-1.5 w-full border-0 bg-transparent p-0 font-mono text-xs text-slate-500 placeholder:text-slate-400 focus:ring-0 focus:ring-offset-0"
                          />
                        </div>
                      )}

                      {block.type === "code" && (
                        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
                          <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2">
                            <input
                              type="text"
                              value={block.language}
                              placeholder="typescript"
                              onChange={(event) => updateBlock(index, { ...block, language: event.target.value })}
                              className="w-40 border-0 bg-transparent p-0 font-mono text-xs text-cyan-300 placeholder:text-slate-500 focus:ring-0 focus:ring-offset-0"
                            />
                            <span className="font-mono text-[10px] uppercase text-slate-500">Code block</span>
                          </div>
                          <textarea
                            data-block-input={block.id}
                            value={block.code}
                            rows={6}
                            spellCheck={false}
                            placeholder="// Paste or write code..."
                            onChange={(event) =>
                              updateBlock(index, { ...block, code: event.target.value }, `code-${block.id}`)
                            }
                            className="w-full resize-y whitespace-pre-wrap break-words border-0 bg-transparent p-3.5 font-mono text-xs leading-6 text-slate-100 placeholder:text-slate-600 focus:ring-0 focus:ring-offset-0 sm:text-sm"
                          />
                        </div>
                      )}

                      {block.type === "list" && (
                        <div className="py-1">
                          <div className="mb-2 flex items-center justify-between gap-2 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              {block.ordered ? "Numbered list" : "Bulleted list"}
                            </span>
                            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px]">
                              <button
                                type="button"
                                onClick={() => updateBlock(index, { ...block, ordered: false })}
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold transition-colors ${
                                  !block.ordered ? "bg-slate-950 text-white" : "text-slate-600 hover:text-slate-950"
                                }`}
                              >
                                <List size={11} aria-hidden />
                                Bullets
                              </button>
                              <button
                                type="button"
                                onClick={() => updateBlock(index, { ...block, ordered: true })}
                                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold transition-colors ${
                                  block.ordered ? "bg-slate-950 text-white" : "text-slate-600 hover:text-slate-950"
                                }`}
                              >
                                <ListOrdered size={11} aria-hidden />
                                1. 2. 3.
                              </button>
                            </div>
                          </div>

                          <div className="space-y-2 pl-1">
                            {(block.items.length > 0 ? block.items : [""]).map((item, itemIdx) => (
                              <div key={itemIdx} className="flex items-start gap-3">
                                <span
                                  aria-hidden
                                  className="mt-1.5 w-5 shrink-0 select-none text-right font-mono text-sm font-semibold text-slate-500"
                                >
                                  {block.ordered ? `${itemIdx + 1}.` : "•"}
                                </span>
                                <RichEditable
                                  dataBlockInput={itemIdx === 0 ? block.id : `${block.id}-${itemIdx}`}
                                  value={item}
                                  placeholder={itemIdx === 0 ? "List item..." : "Next item..."}
                                  onChange={(nextText) => {
                                    const nextItems = block.items.map((existing, i) =>
                                      i === itemIdx ? nextText : existing,
                                    );
                                    updateBlock(index, { ...block, items: nextItems }, `list-${block.id}-${itemIdx}`);
                                  }}
                                  onKeyDown={(event) => {
                                    if (event.key === "Enter" && !event.shiftKey) {
                                      event.preventDefault();
                                      if (item.trim() === "" && block.items.length > 1 && itemIdx === block.items.length - 1) {
                                        const trimmedItems = block.items.slice(0, -1);
                                        const newParagraph = createBlock("paragraph");
                                        commitDraft((prev) => {
                                          const nextBlocks = [...prev.blocks];
                                          nextBlocks[index] = { ...block, items: trimmedItems };
                                          nextBlocks.splice(index + 1, 0, newParagraph);
                                          return { ...prev, blocks: nextBlocks };
                                        });
                                        focusBlockRef.current = newParagraph.id;
                                        return;
                                      }
                                      const nextItems = [...block.items];
                                      nextItems.splice(itemIdx + 1, 0, "");
                                      updateBlock(index, { ...block, items: nextItems });
                                      focusBlockRef.current = `${block.id}-${itemIdx + 1}`;
                                    } else if (event.key === "Backspace" && item === "") {
                                      event.preventDefault();
                                      if (block.items.length <= 1) {
                                        removeBlock(index);
                                      } else {
                                        const nextItems = block.items.filter((_, i) => i !== itemIdx);
                                        updateBlock(index, { ...block, items: nextItems });
                                        const prevIdx = Math.max(0, itemIdx - 1);
                                        focusBlockRef.current = prevIdx === 0 ? block.id : `${block.id}-${prevIdx}`;
                                      }
                                    }
                                  }}
                                  className="py-1 text-base leading-7 text-slate-800 sm:text-lg"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {block.type === "image" && (
                        <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                          <ImageUploadField
                            label="Inline article image"
                            value={block.url}
                            folder="blog"
                            placeholder="Upload via Cloudinary or paste image URL"
                            onChange={(url) => updateBlock(index, { ...block, url })}
                          />
                          <input
                            data-block-input={block.id}
                            type="text"
                            value={block.caption ?? ""}
                            placeholder="Optional image caption"
                            onChange={(event) => updateBlock(index, { ...block, caption: event.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 placeholder:text-slate-400"
                          />
                        </div>
                      )}

                      {block.type === "divider" && (
                        <div className="flex items-center justify-center gap-3 py-3 text-slate-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                        </div>
                      )}

                      {/* Subtle Block Reorder / Delete Controls */}
                      <div className="mt-1 flex items-center justify-end gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() => moveBlock(index, -1)}
                          disabled={index === 0}
                          aria-label="Move block up"
                          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-25"
                        >
                          <ArrowUp size={13} aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(index, 1)}
                          disabled={index === draft.blocks.length - 1}
                          aria-label="Move block down"
                          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-25"
                        >
                          <ArrowDown size={13} aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(index)}
                          aria-label="Delete block"
                          className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={13} aria-hidden />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Clean Medium-style '+' Row Below Last Block */}
            <div className="relative mt-6 pl-10 sm:pl-12">
              <div className="absolute left-0 top-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuBlockId(null);
                    setBottomMenuOpen((prev) => !prev);
                  }}
                  aria-expanded={bottomMenuOpen}
                  aria-label="Add block below"
                  className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                    bottomMenuOpen
                      ? "rotate-45 border-slate-950 bg-slate-950 text-white"
                      : "border-slate-300 bg-white text-slate-500 hover:border-slate-900 hover:text-slate-900"
                  }`}
                >
                  <Plus size={15} aria-hidden />
                </button>
              </div>

              {bottomMenuOpen ? (
                <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                  {INSERT_ACTIONS.map(({ type, label, icon: Icon }) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setBottomMenuOpen(false);
                        insertBlockAfter(draft.blocks.length - 1, type);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-900 hover:bg-slate-950 hover:text-white"
                    >
                      <Icon size={13} aria-hidden />
                      {label}
                    </button>
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => insertBlockAfter(draft.blocks.length - 1, "paragraph")}
                  className="flex min-h-9 w-full items-center text-left text-base text-slate-300 transition-colors hover:text-slate-500"
                >
                  Continue writing or click + to insert a block...
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Story Settings SlideOver */}
      <SlideOver
        open={settingsOpen}
        title="Story Settings & SEO"
        subtitle="Configure URL slug, cover image, category, tags, and search snippet."
        onClose={() => setSettingsOpen(false)}
      >
        <TextField
          label="URL Slug"
          value={draft.slug}
          placeholder="my-article-slug"
          hint={`Live URL: /blog/${draft.slug || slugifyBlogTitle(draft.title) || "story"}`}
          onChange={(slug) => {
            setSlugTouched(true);
            commitDraft({ ...draft, slug: slugifyBlogTitle(slug) }, "slug");
          }}
        />
        <TextField
          label="Category"
          value={draft.category}
          placeholder="Engineering, Kenya Finance, Architecture..."
          onChange={(category) => commitDraft({ ...draft, category }, "category")}
        />
        <ImageUploadField
          label="Cover image"
          value={draft.coverImage ?? ""}
          folder="blog"
          placeholder="/workspace.jpg or upload via Cloudinary"
          onChange={(coverImage) => commitDraft({ ...draft, coverImage })}
        />
        <TextAreaField
          label="SEO Excerpt / Meta description"
          rows={3}
          value={draft.excerpt}
          counter={{ current: draft.excerpt.length, max: 160 }}
          placeholder="Short summary for Google search results and blog cards."
          onChange={(excerpt) => commitDraft({ ...draft, excerpt }, "excerpt")}
        />
        <TagInput
          label="Tags"
          tags={draft.tags}
          onChange={(tags) => commitDraft({ ...draft, tags })}
          placeholder="Add tag (e.g. Next.js, Kenya PAYE)..."
        />
        <TextField
          label="Publish date"
          type="date"
          value={draft.publishedAt.slice(0, 10)}
          onChange={(date) =>
            commitDraft({
              ...draft,
              publishedAt: date ? new Date(`${date}T09:00:00.000Z`).toISOString() : draft.publishedAt,
            })
          }
        />
      </SlideOver>
    </div>
  );
}

function AutoGrowTextarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [props.value]);

  return <textarea ref={ref} rows={1} {...props} />;
}
