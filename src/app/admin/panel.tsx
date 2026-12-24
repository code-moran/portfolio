"use client";

import {
  AlertCircle,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  LayoutDashboard,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  User,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { HeroStat, PortfolioContent } from "@/types/portfolio";
import AboutSkillsEditor from "@/components/admin/AboutSkillsEditor";
import { SectionCard, TagInput, TextAreaField, TextField } from "@/components/admin/AdminFields";
import BlogManager from "@/components/admin/BlogManager";
import { ConfirmDialog } from "@/components/admin/CrudPrimitives";
import ImageUploadField from "@/components/admin/ImageUploadField";
import ProjectsEditor from "@/components/admin/ProjectsEditor";

type Status = "idle" | "loading" | "saving" | "saved" | "error";
type TabId = "overview" | "hero" | "projects" | "blog" | "about" | "profile" | "seo" | "backup";

const NAV_TABS: Array<{ id: TabId; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "hero", label: "Hero & Stats", icon: Sparkles },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "blog", label: "Blog", icon: FileText },
  { id: "about", label: "About & Skills", icon: Wrench },
  { id: "profile", label: "Profile & Contact", icon: User },
  { id: "seo", label: "SEO & GEO", icon: Globe },
  { id: "backup", label: "JSON & Backup", icon: Code2 },
];

export default function AdminPanel() {
  const [content, setContent] = useState<PortfolioContent | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState<string>("");
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");
  const [rawJsonDraft, setRawJsonDraft] = useState("");
  const [rawJsonError, setRawJsonError] = useState("");
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  const { data: session, status: authStatus } = useSession();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadContent() {
      if (authStatus === "loading") {
        return;
      }

      if (authStatus === "unauthenticated") {
        router.replace("/admin/login");
        return;
      }

      try {
        const response = await fetch("/api/content", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Could not load portfolio content.");
        }

        const nextContent = (await response.json()) as PortfolioContent;
        const serialized = JSON.stringify(nextContent);
        setContent(nextContent);
        setSavedSnapshot(serialized);
        setRawJsonDraft(JSON.stringify(nextContent, null, 2));
        setStatus("idle");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Could not load content.");
        setStatus("error");
      }
    }

    loadContent();
  }, [authStatus, router]);

  const isDirty = useMemo(() => {
    if (!content) return false;
    return JSON.stringify(content) !== savedSnapshot;
  }, [content, savedSnapshot]);

  const seoMetrics = useMemo(() => {
    if (!content) {
      return { score: 0, titleLen: 0, descLen: 0, warnings: [] as string[] };
    }

    const titleLen = content.site.title.trim().length;
    const descLen = content.site.description.trim().length;
    const warnings: string[] = [];
    let score = 100;

    if (titleLen < 20 || titleLen > 60) {
      score -= 15;
      warnings.push("Keep SEO title between 20 and 60 characters.");
    }
    if (descLen < 70 || descLen > 160) {
      score -= 15;
      warnings.push("Keep SEO description between 70 and 160 characters.");
    }
    if (!content.site.url.startsWith("https://")) {
      score -= 15;
      warnings.push("Site URL should use https://.");
    }
    if (!content.hero.imageAlt.trim()) {
      score -= 10;
      warnings.push("Hero image is missing alt text.");
    }
    const deadProjects = content.projects.filter(
      (p) => (p.live.trim() === "#" || !p.live.trim()) && (p.github.trim() === "#" || !p.github.trim()),
    ).length;
    if (deadProjects > 0) {
      score -= Math.min(20, deadProjects * 5);
      warnings.push(`${deadProjects} project(s) still need real Live or GitHub links.`);
    }

    return {
      score: Math.max(0, score),
      titleLen,
      descLen,
      warnings,
    };
  }, [content]);

  const saveContent = useCallback(async () => {
    if (!content) return;

    setStatus("saving");
    setMessage("");

    try {
      const response = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });

      if (response.status === 401) {
        throw new Error("Session expired. Sign in again and retry.");
      }

      if (!response.ok) {
        const errBody = (await response.json().catch(() => null)) as { message?: string } | null;
        throw new Error(errBody?.message || "Save failed. Check required fields and retry.");
      }

      const result = (await response.json()) as { content: PortfolioContent };
      const serialized = JSON.stringify(result.content);
      setContent(result.content);
      setSavedSnapshot(serialized);
      setRawJsonDraft(JSON.stringify(result.content, null, 2));
      setStatus("saved");
      setMessage("Changes saved and published to the live portfolio.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Save failed.");
    }
  }, [content]);

  // Ctrl+S / Cmd+S shortcut
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (isDirty && status !== "saving") {
          void saveContent();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDirty, saveContent, status]);

  function discardChanges() {
    if (!savedSnapshot) return;
    const restored = JSON.parse(savedSnapshot) as PortfolioContent;
    setContent(restored);
    setRawJsonDraft(JSON.stringify(restored, null, 2));
    setRawJsonError("");
    setStatus("idle");
    setMessage("Unsaved changes discarded.");
  }

  function exportJsonBackup() {
    if (!content) return;
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `portfolio-content-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function applyRawJson() {
    try {
      const parsed = JSON.parse(rawJsonDraft) as PortfolioContent;
      if (!parsed?.site?.title || !parsed?.profile?.name || !Array.isArray(parsed.projects)) {
        throw new Error("JSON is missing required portfolio fields (site, profile, or projects).");
      }
      setContent(parsed);
      setRawJsonError("");
      setStatus("idle");
      setMessage("JSON applied to draft. Click Save & Publish to persist.");
    } catch (error) {
      setRawJsonError(error instanceof Error ? error.message : "Invalid JSON.");
    }
  }

  function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      setRawJsonDraft(text);
      try {
        const parsed = JSON.parse(text) as PortfolioContent;
        if (!parsed?.site?.title || !parsed?.profile?.name || !Array.isArray(parsed.projects)) {
          throw new Error("Imported file does not match PortfolioContent schema.");
        }
        setContent(parsed);
        setRawJsonError("");
        setStatus("idle");
        setMessage(`Imported "${file.name}" into draft. Click Save & Publish to apply.`);
      } catch (error) {
        setRawJsonError(error instanceof Error ? error.message : "Could not parse imported JSON.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  function updateHeroStat(index: number, patch: Partial<HeroStat>) {
    if (!content) return;
    const stats = content.hero.stats.map((stat, idx) => (idx === index ? { ...stat, ...patch } : stat));
    setContent({ ...content, hero: { ...content.hero, stats } });
  }

  function addHeroStat() {
    if (!content) return;
    setContent({
      ...content,
      hero: {
        ...content.hero,
        stats: [...content.hero.stats, { value: "10+", label: "New Metric" }],
      },
    });
  }

  function removeHeroStat(index: number) {
    if (!content) return;
    setContent({
      ...content,
      hero: {
        ...content.hero,
        stats: content.hero.stats.filter((_, idx) => idx !== index),
      },
    });
  }

  if (!content) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="panel w-full max-w-md p-8 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950 font-mono text-sm font-bold text-cyan-300">
            TN
          </div>
          <p className="mt-4 text-sm font-medium text-slate-600">
            {status === "error" ? message : "Loading Portfolio CMS..."}
          </p>
        </div>
      </main>
    );
  }

  const featuredCount = content.projects.filter((p) => p.featured).length;
  const totalSkills = content.about.skills.reduce((sum, group) => sum + group.skills.length, 0);

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[260px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-slate-200/90 bg-white lg:flex lg:flex-col lg:justify-between">
        <div className="sticky top-0 flex h-screen flex-col justify-between p-4">
          <div>
            <Link href="/" className="flex items-center gap-2.5 rounded-xl px-2 py-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 font-mono text-xs font-bold text-cyan-300">
                TN
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-950">{content.profile.name}</p>
                <p className="font-mono text-[11px] text-cyan-700">Portfolio CMS</p>
              </div>
            </Link>

            <nav aria-label="Admin sections" className="mt-6 space-y-1">
              {NAV_TABS.map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (id === "backup") {
                        setRawJsonDraft(JSON.stringify(content, null, 2));
                        setRawJsonError("");
                      }
                      setActiveTab(id);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                      active
                        ? "bg-slate-950 text-white shadow-xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon size={16} aria-hidden />
                      <span>{label}</span>
                    </span>
                    {id === "projects" && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                          active ? "bg-white/15 text-cyan-200" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {content.projects.length}
                      </span>
                    )}
                    {id === "blog" && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                          active ? "bg-white/15 text-cyan-200" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {(content.posts ?? []).length}
                      </span>
                    )}
                    {id === "seo" && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                          active
                            ? "bg-white/15 text-cyan-200"
                            : seoMetrics.score >= 85
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {seoMetrics.score}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2 border-t border-slate-200/80 pt-4">
            {session?.user?.email && (
              <p className="truncate px-2 text-xs text-slate-500" title={session.user.email}>
                Signed in as <span className="font-semibold text-slate-700">{session.user.email}</span>
              </p>
            )}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-white hover:text-slate-950"
            >
              <span>View live site</span>
              <ExternalLink size={14} aria-hidden />
            </a>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700"
            >
              <LogOut size={14} aria-hidden />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-col">
        {/* Sticky Top Command Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 font-mono text-xs font-bold text-cyan-300 lg:hidden">
                TN
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-slate-950 sm:text-lg">
                  {NAV_TABS.find((t) => t.id === activeTab)?.label}
                </h1>
                <div className="flex items-center gap-2 text-xs">
                  {isDirty ? (
                    <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                      <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden />
                      Unsaved changes
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
                      All changes saved
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isDirty && (
                <button
                  type="button"
                  onClick={() => setConfirmDiscardOpen(true)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw size={14} aria-hidden />
                  <span className="hidden sm:inline">Discard</span>
                </button>
              )}
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <ExternalLink size={14} aria-hidden />
                <span>Site</span>
              </a>
              <button
                type="button"
                onClick={saveContent}
                disabled={status === "saving" || !isDirty}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={14} aria-hidden />
                {status === "saving" ? "Saving..." : "Save & Publish"}
              </button>
            </div>
          </div>

          {/* Mobile horizontal tab bar */}
          <nav
            aria-label="Mobile admin sections"
            className="flex gap-1.5 overflow-x-auto border-t border-slate-100 px-4 py-2 lg:hidden"
          >
            {NAV_TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    if (id === "backup") {
                      setRawJsonDraft(JSON.stringify(content, null, 2));
                      setRawJsonError("");
                    }
                    setActiveTab(id);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Icon size={13} aria-hidden />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </header>

        {/* Status banner */}
        {message && (
          <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
                status === "error"
                  ? "border-red-200 bg-red-50 text-red-800"
                  : "border-emerald-200 bg-emerald-50 text-emerald-900"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {status === "error" ? (
                  <AlertCircle size={16} aria-hidden />
                ) : (
                  <CheckCircle2 size={16} aria-hidden />
                )}
                {message}
              </span>
              <button
                type="button"
                onClick={() => setMessage("")}
                className="text-xs font-semibold opacity-70 hover:opacity-100"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Active View */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8">
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatTile label="Total projects" value={String(content.projects.length)} note={`${featuredCount} featured`} />
                <StatTile label="Skill groups" value={String(content.about.skills.length)} note={`${totalSkills} skills`} />
                <StatTile label="Core services" value={String(content.about.services.length)} note="Shown on homepage" />
                <StatTile
                  label="SEO health"
                  value={`${seoMetrics.score}/100`}
                  note={seoMetrics.warnings.length === 0 ? "Looking strong" : `${seoMetrics.warnings.length} tip(s)`}
                  emphasis={seoMetrics.score >= 85}
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                <SectionCard
                  title="Live Google Search Preview"
                  description="How your homepage title and meta description appear in search results."
                >
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <p className="truncate text-xs text-slate-500">{content.site.url}</p>
                    <p className="mt-1 text-lg font-medium leading-snug text-blue-700">{content.site.title}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{content.site.description}</p>
                  </div>
                  {seoMetrics.warnings.length > 0 && (
                    <ul className="space-y-1.5 text-xs text-amber-800">
                      {seoMetrics.warnings.map((warning) => (
                        <li key={warning} className="flex items-start gap-1.5">
                          <AlertCircle size={14} className="mt-0.5 shrink-0 text-amber-600" aria-hidden />
                          <span>{warning}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </SectionCard>

                <SectionCard title="Quick Actions" description="Jump directly to key CMS sections or live endpoints.">
                  <div className="grid gap-2 sm:grid-cols-2">
                    {[
                      { label: "Write a blog post", tab: "blog" as TabId },
                      { label: "Manage projects", tab: "projects" as TabId },
                      { label: "Edit hero & stats", tab: "hero" as TabId },
                      { label: "Tune SEO & GEO", tab: "seo" as TabId },
                    ].map((item) => (
                      <button
                        key={item.tab}
                        type="button"
                        onClick={() => setActiveTab(item.tab)}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-950"
                      >
                        {item.label} →
                      </button>
                    ))}
                  </div>

                  <div className="border-t border-slate-200/80 pt-3">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Live Endpoints
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {[
                        { label: "Homepage", href: "/" },
                        { label: "Blog", href: "/blog" },
                        { label: "Utilities", href: "/utilities" },
                        { label: "sitemap.xml", href: "/sitemap.xml" },
                        { label: "robots.txt", href: "/robots.txt" },
                        { label: "llms.txt", href: "/llms.txt" },
                      ].map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 hover:border-cyan-300 hover:text-cyan-800"
                        >
                          {link.label}
                          <ExternalLink size={11} aria-hidden />
                        </a>
                      ))}
                    </div>
                  </div>
                </SectionCard>
              </div>
            </div>
          )}

          {activeTab === "hero" && (
            <div className="space-y-6">
              <SectionCard title="Hero Copy & Media" description="First impression shown above the fold on your homepage.">
                <TextField
                  label="Kicker badge"
                  value={content.hero.kicker}
                  onChange={(value) => setContent({ ...content, hero: { ...content.hero, kicker: value } })}
                />
                <TextAreaField
                  label="Main headline (H1)"
                  rows={2}
                  value={content.hero.headline}
                  onChange={(value) => setContent({ ...content, hero: { ...content.hero, headline: value } })}
                />
                <TextAreaField
                  label="Supporting paragraph"
                  rows={3}
                  value={content.hero.body}
                  onChange={(value) => setContent({ ...content, hero: { ...content.hero, body: value } })}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label="Primary CTA button"
                    value={content.hero.primaryCta}
                    onChange={(value) => setContent({ ...content, hero: { ...content.hero, primaryCta: value } })}
                  />
                  <TextField
                    label="Secondary CTA button"
                    value={content.hero.secondaryCta}
                    onChange={(value) => setContent({ ...content, hero: { ...content.hero, secondaryCta: value } })}
                  />
                </div>
                <ImageUploadField
                  label="Hero workspace / portrait image"
                  value={content.hero.image}
                  folder="hero"
                  onChange={(value) => setContent({ ...content, hero: { ...content.hero, image: value } })}
                />
                <TextField
                  label="Hero image alt text"
                  value={content.hero.imageAlt}
                  onChange={(value) => setContent({ ...content, hero: { ...content.hero, imageAlt: value } })}
                />
              </SectionCard>

              <SectionCard
                title="Hero Metrics"
                description="Highlight key numbers like projects delivered, years of experience, and clients."
                action={
                  <button
                    type="button"
                    onClick={addHeroStat}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Plus size={14} aria-hidden />
                    Add metric
                  </button>
                }
              >
                <div className="grid gap-3 sm:grid-cols-3">
                  {content.hero.stats.map((stat, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-semibold text-slate-500">Metric #{index + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeHeroStat(index)}
                          aria-label={`Remove metric ${stat.label}`}
                          className="rounded-md p-1 text-red-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 size={13} aria-hidden />
                        </button>
                      </div>
                      <div className="mt-2 space-y-2.5">
                        <TextField
                          label="Value"
                          value={stat.value}
                          placeholder="50+"
                          onChange={(value) => updateHeroStat(index, { value })}
                        />
                        <TextField
                          label="Label"
                          value={stat.label}
                          placeholder="Projects"
                          onChange={(value) => updateHeroStat(index, { label: value })}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          )}

          {activeTab === "projects" && (
            <ProjectsEditor
              section={content.projectsSection}
              projects={content.projects}
              onSectionChange={(projectsSection) => setContent({ ...content, projectsSection })}
              onProjectsChange={(projects) => setContent({ ...content, projects })}
            />
          )}

          {activeTab === "blog" && (
            <BlogManager
              posts={content.posts ?? []}
              authorName={content.profile.name}
              onChange={(posts) => setContent({ ...content, posts })}
            />
          )}

          {activeTab === "about" && (
            <AboutSkillsEditor
              about={content.about}
              onChange={(about) => setContent({ ...content, about })}
            />
          )}

          {activeTab === "profile" && (
            <div className="space-y-6">
              <SectionCard
                title="Profile & Social Links"
                description="Used in navigation, hero badge, contact cards, footer, and Person JSON-LD schema."
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label="Full name"
                    value={content.profile.name}
                    onChange={(value) => setContent({ ...content, profile: { ...content.profile, name: value } })}
                  />
                  <TextField
                    label="Role / Title"
                    value={content.profile.role}
                    onChange={(value) => setContent({ ...content, profile: { ...content.profile, role: value } })}
                  />
                  <TextField
                    label="Email"
                    type="email"
                    value={content.profile.email}
                    onChange={(value) => setContent({ ...content, profile: { ...content.profile, email: value } })}
                  />
                  <TextField
                    label="Phone"
                    value={content.profile.phone}
                    onChange={(value) => setContent({ ...content, profile: { ...content.profile, phone: value } })}
                  />
                  <TextField
                    label="Location"
                    value={content.profile.location}
                    onChange={(value) => setContent({ ...content, profile: { ...content.profile, location: value } })}
                  />
                  <TextField
                    label="GitHub URL"
                    value={content.profile.github}
                    onChange={(value) => setContent({ ...content, profile: { ...content.profile, github: value } })}
                  />
                  <TextField
                    label="LinkedIn URL"
                    value={content.profile.linkedin}
                    onChange={(value) => setContent({ ...content, profile: { ...content.profile, linkedin: value } })}
                  />
                </div>
              </SectionCard>

              <SectionCard title="Contact & Footer Copy">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label="Contact kicker"
                    value={content.contact.kicker}
                    onChange={(value) => setContent({ ...content, contact: { ...content.contact, kicker: value } })}
                  />
                  <TextField
                    label="Footer copyright"
                    value={content.footer.copyright}
                    onChange={(value) => setContent({ ...content, footer: { ...content.footer, copyright: value } })}
                  />
                </div>
                <TextAreaField
                  label="Contact headline"
                  rows={2}
                  value={content.contact.headline}
                  onChange={(value) => setContent({ ...content, contact: { ...content.contact, headline: value } })}
                />
                <TextAreaField
                  label="Contact body"
                  rows={2}
                  value={content.contact.body}
                  onChange={(value) => setContent({ ...content, contact: { ...content.contact, body: value } })}
                />
                <TextAreaField
                  label="Footer summary"
                  rows={2}
                  value={content.footer.summary}
                  onChange={(value) => setContent({ ...content, footer: { ...content.footer, summary: value } })}
                />
              </SectionCard>
            </div>
          )}

          {activeTab === "seo" && (
            <div className="space-y-6">
              <SectionCard
                title="SEO & GEO Metadata"
                description="Drives meta tags, canonical URLs, JSON-LD Person/Service schema, sitemap, and /llms.txt."
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label="Canonical site URL"
                    value={content.site.url}
                    placeholder="https://titusnjiru.dev"
                    onChange={(value) => setContent({ ...content, site: { ...content.site, url: value } })}
                  />
                  <TextField
                    label="Site name"
                    value={content.site.name}
                    onChange={(value) => setContent({ ...content, site: { ...content.site, name: value } })}
                  />
                </div>
                <TextField
                  label="SEO title"
                  value={content.site.title}
                  counter={{ current: seoMetrics.titleLen, max: 60 }}
                  onChange={(value) => setContent({ ...content, site: { ...content.site, title: value } })}
                />
                <TextAreaField
                  label="SEO meta description"
                  rows={3}
                  value={content.site.description}
                  counter={{ current: seoMetrics.descLen, max: 160 }}
                  onChange={(value) => setContent({ ...content, site: { ...content.site, description: value } })}
                />
                <ImageUploadField
                  label="Schema / Profile image"
                  value={content.site.image}
                  folder="seo"
                  onChange={(value) => setContent({ ...content, site: { ...content.site, image: value } })}
                />
                <TagInput
                  label="SEO keywords"
                  tags={content.site.keywords}
                  onChange={(keywords) => setContent({ ...content, site: { ...content.site, keywords } })}
                  placeholder="Add keyword and press Enter..."
                />
              </SectionCard>
            </div>
          )}

          {activeTab === "backup" && (
            <SectionCard
              title="JSON Backup & Raw Editor"
              description="Export a full backup, import a JSON snapshot, or edit the complete payload directly."
              action={
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
                  >
                    <Upload size={13} aria-hidden />
                    Import JSON
                  </button>
                  <button
                    type="button"
                    onClick={exportJsonBackup}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Download size={13} aria-hidden />
                    Export Backup
                  </button>
                </div>
              }
            >
              {rawJsonError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {rawJsonError}
                </p>
              )}
              <textarea
                value={rawJsonDraft}
                rows={22}
                spellCheck={false}
                onChange={(event) => setRawJsonDraft(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-950 p-4 font-mono text-xs leading-5 text-slate-100 focus:border-cyan-500"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={applyRawJson}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-700 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-800"
                >
                  Apply JSON to draft
                </button>
              </div>
            </SectionCard>
          )}
        </main>

        {/* Floating Unsaved Changes Action Bar */}
        {isDirty && (
          <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 lg:left-[260px]">
            <div className="pointer-events-auto flex w-full max-w-xl items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400" aria-hidden />
                <p className="truncate text-xs font-semibold sm:text-sm">You have unsaved changes</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDiscardOpen(true)}
                  className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={saveContent}
                  disabled={status === "saving"}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-cyan-400 disabled:opacity-60"
                >
                  <Save size={13} aria-hidden />
                  {status === "saving" ? "Saving..." : "Save & Publish"}
                </button>
              </div>
            </div>
          </div>
        )}

        <ConfirmDialog
          open={confirmDiscardOpen}
          title="Discard unsaved changes?"
          description="All edits since your last save will be reverted back to the currently published content."
          confirmLabel="Discard changes"
          onCancel={() => setConfirmDiscardOpen(false)}
          onConfirm={() => {
            setConfirmDiscardOpen(false);
            discardChanges();
          }}
        />
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  note,
  emphasis = false,
}: {
  label: string;
  value: string;
  note: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 ${
        emphasis
          ? "border-slate-900 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 text-white shadow-sm"
          : "border-slate-200/90 bg-white shadow-2xs"
      }`}
    >
      <p className={`text-xs font-semibold uppercase tracking-wider ${emphasis ? "text-cyan-200" : "text-slate-500"}`}>
        {label}
      </p>
      <p className="mt-2 font-mono text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">{value}</p>
      <p className={`mt-1 text-xs ${emphasis ? "text-slate-300" : "text-slate-500"}`}>{note}</p>
    </div>
  );
}
