"use client";

import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  ExternalLink,
  FolderPlus,
  Github,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { getProjectSlug } from "@/lib/projects";
import type { ProjectContent, ProjectsSectionContent } from "@/types/portfolio";
import { SectionCard, TagInput, TextAreaField, TextField } from "./AdminFields";
import { ConfirmDialog, SlideOver, UndoToast } from "./CrudPrimitives";
import ImageUploadField from "./ImageUploadField";

type StatusFilter = "all" | "featured" | "needs-links";
type ViewMode = "table" | "grid";

function isRealUrl(url: string) {
  const trimmed = url.trim();
  return Boolean(trimmed && trimmed !== "#" && (trimmed.startsWith("https://") || trimmed.startsWith("http://")));
}

function projectNeedsLinks(project: ProjectContent) {
  return !isRealUrl(project.live) && !isRealUrl(project.github);
}

export default function ProjectsEditor({
  section,
  projects,
  onSectionChange,
  onProjectsChange,
}: {
  section: ProjectsSectionContent;
  projects: ProjectContent[];
  onSectionChange: (next: ProjectsSectionContent) => void;
  onProjectsChange: (next: ProjectContent[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Slide-over drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<ProjectContent | null>(null);

  // Confirm delete & Undo toast state
  const [pendingDeleteIds, setPendingDeleteIds] = useState<number[]>([]);
  const [undoSnapshot, setUndoSnapshot] = useState<{ projects: ProjectContent[]; message: string } | null>(null);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean)))],
    [projects],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (categoryFilter !== "All" && project.category !== categoryFilter) return false;
      if (statusFilter === "featured" && !project.featured) return false;
      if (statusFilter === "needs-links" && !projectNeedsLinks(project)) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.technologies.some((tech) => tech.toLowerCase().includes(q))
      );
    });
  }, [categoryFilter, projects, query, statusFilter]);

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((project) => selectedIds.includes(project.id));

  function openCreateDrawer() {
    const maxId = projects.reduce((acc, item) => Math.max(acc, item.id), 0);
    setEditingId(null);
    setDraft({
      id: maxId + 1,
      title: "",
      description: "",
      category: "Full Stack",
      date: String(new Date().getFullYear()),
      github: "",
      live: "",
      featured: false,
      technologies: ["Next.js", "TypeScript"],
      image: "",
    });
    setDrawerOpen(true);
  }

  function openEditDrawer(project: ProjectContent) {
    setEditingId(project.id);
    setDraft({ ...project, technologies: [...project.technologies] });
    setDrawerOpen(true);
  }

  function saveDraft() {
    if (!draft) return;
    const normalized: ProjectContent = {
      ...draft,
      title: draft.title.trim() || "Untitled Project",
      category: draft.category.trim() || "Web App",
      date: draft.date.trim() || String(new Date().getFullYear()),
      description: draft.description.trim(),
      github: draft.github.trim(),
      live: draft.live.trim(),
      image: draft.image?.trim() || undefined,
    };

    if (editingId === null) {
      onProjectsChange([normalized, ...projects]);
      setUndoSnapshot({ projects, message: `Created "${normalized.title}".` });
    } else {
      onProjectsChange(projects.map((item) => (item.id === editingId ? normalized : item)));
      setUndoSnapshot({ projects, message: `Updated "${normalized.title}".` });
    }
    setDrawerOpen(false);
    setDraft(null);
  }

  function duplicateProject(project: ProjectContent) {
    const maxId = projects.reduce((acc, item) => Math.max(acc, item.id), 0);
    const copy: ProjectContent = {
      ...project,
      id: maxId + 1,
      title: `${project.title} (Copy)`,
      featured: false,
      technologies: [...project.technologies],
    };
    onProjectsChange([copy, ...projects]);
    setUndoSnapshot({ projects, message: `Duplicated "${project.title}".` });
  }

  function toggleFeatured(id: number) {
    onProjectsChange(projects.map((item) => (item.id === id ? { ...item, featured: !item.featured } : item)));
  }

  function moveProject(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const next = [...projects];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onProjectsChange(next);
  }

  function confirmDelete() {
    if (pendingDeleteIds.length === 0) return;
    const idSet = new Set(pendingDeleteIds);
    const deletedCount = pendingDeleteIds.length;
    const firstTitle = projects.find((p) => p.id === pendingDeleteIds[0])?.title ?? "project";
    setUndoSnapshot({
      projects,
      message: deletedCount === 1 ? `Deleted "${firstTitle}".` : `Deleted ${deletedCount} projects.`,
    });
    onProjectsChange(projects.filter((item) => !idSet.has(item.id)));
    setSelectedIds((prev) => prev.filter((id) => !idSet.has(id)));
    setPendingDeleteIds([]);
  }

  function bulkSetFeatured(featured: boolean) {
    const idSet = new Set(selectedIds);
    setUndoSnapshot({
      projects,
      message: `${featured ? "Featured" : "Unfeatured"} ${selectedIds.length} project(s).`,
    });
    onProjectsChange(projects.map((item) => (idSet.has(item.id) ? { ...item, featured } : item)));
    setSelectedIds([]);
  }

  function toggleSelectAll() {
    if (allFilteredSelected) {
      const filteredSet = new Set(filtered.map((p) => p.id));
      setSelectedIds((prev) => prev.filter((id) => !filteredSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...filtered.map((p) => p.id)]);
      setSelectedIds(Array.from(merged));
    }
  }

  function toggleSelectOne(id: number) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  const hasActiveFilters = query.trim() !== "" || categoryFilter !== "All" || statusFilter !== "all";

  return (
    <div className="space-y-6">
      <SectionCard
        title="Projects Section Header"
        description="Introductory copy displayed above the portfolio projects grid."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Section kicker"
            value={section.kicker}
            onChange={(value) => onSectionChange({ ...section, kicker: value })}
          />
          <TextField
            label="Headline"
            value={section.headline}
            onChange={(value) => onSectionChange({ ...section, headline: value })}
          />
        </div>
        <TextAreaField
          label="Intro body"
          rows={2}
          value={section.body}
          onChange={(value) => onSectionChange({ ...section, body: value })}
        />
      </SectionCard>

      {/* Main CRUD Card */}
      <SectionCard
        title={`Projects Directory (${projects.length})`}
        description="Search, filter, reorder, bulk-manage, or click any project to edit in the slide-over drawer."
        action={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-label="Table view"
                aria-pressed={viewMode === "table"}
                className={`rounded-lg p-1.5 transition-colors ${
                  viewMode === "table" ? "bg-white text-slate-950 shadow-2xs" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <List size={15} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                className={`rounded-lg p-1.5 transition-colors ${
                  viewMode === "grid" ? "bg-white text-slate-950 shadow-2xs" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <LayoutGrid size={15} aria-hidden />
              </button>
            </div>

            <button
              type="button"
              onClick={openCreateDrawer}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800"
            >
              <Plus size={14} aria-hidden />
              New project
            </button>
          </div>
        }
      >
        {/* Toolbar: Search + Filters */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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
              placeholder="Search projects by title, stack, or description..."
              className="min-h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-cyan-700"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "All categories" : cat}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "featured", label: "Featured" },
                  { id: "needs-links", label: "Needs links" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-lg px-2.5 py-1.5 font-semibold transition-colors ${
                    statusFilter === tab.id ? "bg-slate-950 text-white" : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bulk Action Bar */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-200 bg-cyan-50/80 px-4 py-2.5 text-xs">
            <span className="font-semibold text-cyan-950">{selectedIds.length} selected</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => bulkSetFeatured(true)}
                className="rounded-lg border border-cyan-200 bg-white px-2.5 py-1.5 font-semibold text-slate-800 hover:bg-slate-50"
              >
                Feature
              </button>
              <button
                type="button"
                onClick={() => bulkSetFeatured(false)}
                className="rounded-lg border border-cyan-200 bg-white px-2.5 py-1.5 font-semibold text-slate-800 hover:bg-slate-50"
              >
                Unfeature
              </button>
              <button
                type="button"
                onClick={() => setPendingDeleteIds(selectedIds)}
                className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 font-semibold text-white hover:bg-red-700"
              >
                <Trash2 size={12} aria-hidden />
                Delete
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="px-2 py-1 text-slate-600 hover:text-slate-950"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-12 text-center">
            <div className="rounded-xl border border-slate-200 bg-white p-3 text-slate-500 shadow-2xs">
              <FolderPlus size={22} aria-hidden />
            </div>
            <p className="mt-3 text-sm font-bold text-slate-900">
              {hasActiveFilters ? "No matching projects" : "No projects yet"}
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              {hasActiveFilters
                ? "Try clearing your search or status filter to view all projects."
                : "Create your first portfolio case study to showcase your work."}
            </p>
            <div className="mt-4 flex gap-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategoryFilter("All");
                    setStatusFilter("all");
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Clear filters
                </button>
              )}
              <button
                type="button"
                onClick={openCreateDrawer}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus size={14} aria-hidden />
                New project
              </button>
            </div>
          </div>
        ) : viewMode === "table" ? (
          /* Modern Data Table View */
          <div className="overflow-x-auto rounded-xl border border-slate-200/90">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="w-10 px-3 py-3">
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all visible projects"
                      className="h-4 w-4 rounded accent-slate-950"
                    />
                  </th>
                  <th className="px-3 py-3">Project</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Stack</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 bg-white">
                {filtered.map((project) => {
                  const realIndex = projects.findIndex((p) => p.id === project.id);
                  const needsLinks = projectNeedsLinks(project);
                  const isSelected = selectedIds.includes(project.id);

                  return (
                    <tr
                      key={project.id}
                      className={`transition-colors ${isSelected ? "bg-cyan-50/40" : "hover:bg-slate-50/70"}`}
                    >
                      <td className="px-3 py-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(project.id)}
                          aria-label={`Select ${project.title}`}
                          className="h-4 w-4 rounded accent-slate-950"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => openEditDrawer(project)}
                          className="group text-left"
                        >
                          <p className="font-semibold text-slate-950 group-hover:text-cyan-800">{project.title}</p>
                          <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-slate-500">{project.description}</p>
                        </button>
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {project.category}
                        </span>
                        <span className="mt-1 block font-mono text-[11px] text-slate-400">{project.date}</span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-col items-start gap-1">
                          {project.featured && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                              <Star size={10} className="fill-amber-600 text-amber-600" aria-hidden />
                              Featured
                            </span>
                          )}
                          {needsLinks ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                              <AlertTriangle size={10} className="text-amber-600" aria-hidden />
                              No URLs
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              <CheckCircle2 size={10} aria-hidden />
                              Linked
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex max-w-[200px] flex-wrap gap-1">
                          {project.technologies.slice(0, 3).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                            >
                              {tech}
                            </span>
                          ))}
                          {project.technologies.length > 3 && (
                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-500">
                              +{project.technologies.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEditDrawer(project)}
                            title="Edit project"
                            aria-label={`Edit ${project.title}`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-950"
                          >
                            <Pencil size={14} aria-hidden />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFeatured(project.id)}
                            title={project.featured ? "Unfeature" : "Feature"}
                            aria-label={project.featured ? `Unfeature ${project.title}` : `Feature ${project.title}`}
                            className={`rounded-lg p-1.5 ${
                              project.featured
                                ? "bg-amber-50 text-amber-600 hover:bg-amber-100"
                                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            }`}
                          >
                            <Star size={14} className={project.featured ? "fill-amber-500" : ""} aria-hidden />
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateProject(project)}
                            title="Duplicate"
                            aria-label={`Duplicate ${project.title}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Copy size={14} aria-hidden />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveProject(realIndex, -1)}
                            disabled={realIndex === 0}
                            title="Move up"
                            aria-label={`Move ${project.title} up`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                          >
                            <ArrowUp size={14} aria-hidden />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveProject(realIndex, 1)}
                            disabled={realIndex === projects.length - 1}
                            title="Move down"
                            aria-label={`Move ${project.title} down`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                          >
                            <ArrowDown size={14} aria-hidden />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteIds([project.id])}
                            title="Delete"
                            aria-label={`Delete ${project.title}`}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 size={14} aria-hidden />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Card Grid View */
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((project) => {
              const isSelected = selectedIds.includes(project.id);
              const needsLinks = projectNeedsLinks(project);
              return (
                <div
                  key={project.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition-all ${
                    isSelected
                      ? "border-cyan-400 bg-cyan-50/30 ring-1 ring-cyan-400/30"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(project.id)}
                          className="h-4 w-4 rounded accent-slate-950"
                        />
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                          {project.category} · {project.date}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => toggleFeatured(project.id)}
                        aria-label={project.featured ? "Unfeature" : "Feature"}
                        className={`rounded-lg p-1.5 ${
                          project.featured ? "bg-amber-50 text-amber-600" : "text-slate-400 hover:bg-slate-100"
                        }`}
                      >
                        <Star size={14} className={project.featured ? "fill-amber-500" : ""} aria-hidden />
                      </button>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-slate-950">{project.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600">{project.description}</p>

                    <div className="mt-3 flex flex-wrap gap-1">
                      {project.technologies.slice(0, 4).map((tech) => (
                        <span key={tech} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="text-[11px] font-medium text-slate-500">
                      {needsLinks ? "No live URLs" : "Links configured"}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditDrawer(project)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        <Pencil size={12} aria-hidden />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteIds([project.id])}
                        aria-label={`Delete ${project.title}`}
                        className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                      >
                        <Trash2 size={14} aria-hidden />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Slide-Over Create / Edit Drawer */}
      <SlideOver
        open={drawerOpen && draft !== null}
        title={editingId === null ? "Create New Project" : `Edit Project`}
        subtitle="Changes apply to your CMS draft. Press Save & Publish in the top bar when ready."
        onClose={() => {
          setDrawerOpen(false);
          setDraft(null);
        }}
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                setDraft(null);
              }}
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveDraft}
              className="min-h-10 rounded-xl bg-slate-950 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800"
            >
              {editingId === null ? "Create project" : "Apply changes"}
            </button>
          </>
        }
      >
        {draft && (
          <>
            {/* Live Card Preview */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-700">
                Live Card Preview
              </p>
              <div className="mt-2 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                    {draft.category || "Category"}
                  </span>
                  <span className="font-mono">{draft.date || "2026"}</span>
                </div>
                <p className="mt-2.5 text-sm font-bold text-slate-950">{draft.title || "Project Title"}</p>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                  {draft.description || "Short summary of what this project achieved."}
                </p>
                {draft.technologies.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {draft.technologies.slice(0, 4).map((tech) => (
                      <span key={tech} className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px]">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Project title"
                value={draft.title}
                placeholder="e.g. M-Pesa Reconciliation Engine"
                onChange={(title) => setDraft({ ...draft, title })}
              />
              <TextField
                label="Category"
                value={draft.category}
                placeholder="Full Stack, Web App, Mobile..."
                onChange={(category) => setDraft({ ...draft, category })}
              />
              <TextField
                label="Year / Date"
                value={draft.date}
                placeholder="2026"
                onChange={(date) => setDraft({ ...draft, date })}
              />
            </div>

            <ImageUploadField
              label="Project cover image"
              value={draft.image ?? ""}
              folder="projects"
              placeholder="/project1.png or upload via Cloudinary"
              onChange={(image) => setDraft({ ...draft, image })}
            />

            <TextAreaField
              label="Description"
              rows={3}
              value={draft.description}
              placeholder="Explain the problem, architecture, and measurable outcome."
              onChange={(description) => setDraft({ ...draft, description })}
            />

            <TagInput
              label="Technologies"
              tags={draft.technologies}
              onChange={(technologies) => setDraft({ ...draft, technologies })}
              placeholder="Add stack tag and press Enter..."
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="GitHub URL"
                value={draft.github}
                placeholder="https://github.com/..."
                hint={
                  draft.github.trim() && !isRealUrl(draft.github)
                    ? "Enter a full https:// URL or leave blank to hide."
                    : "Leave blank to hide Code button."
                }
                onChange={(github) => setDraft({ ...draft, github })}
              />
              <TextField
                label="Live URL"
                value={draft.live}
                placeholder="https://..."
                hint={
                  draft.live.trim() && !isRealUrl(draft.live)
                    ? "Enter a full https:// URL or leave blank to hide."
                    : "Leave blank to hide Live button."
                }
                onChange={(live) => setDraft({ ...draft, live })}
              />
            </div>

            {(isRealUrl(draft.github) || isRealUrl(draft.live)) && (
              <div className="flex flex-wrap gap-3 text-xs">
                {isRealUrl(draft.github) && (
                  <a
                    href={draft.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-cyan-700 hover:text-cyan-900"
                  >
                    <Github size={13} aria-hidden />
                    Open GitHub
                  </a>
                )}
                {isRealUrl(draft.live) && (
                  <a
                    href={draft.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-cyan-700 hover:text-cyan-900"
                  >
                    <ExternalLink size={13} aria-hidden />
                    Open Live Site
                  </a>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
              <div>
                <p className="text-xs font-semibold text-slate-900">Feature on homepage</p>
                <p className="text-xs text-slate-500">Shown at the top of Selected Work with a cover image.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draft.featured}
                onClick={() => setDraft({ ...draft, featured: !draft.featured })}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  draft.featured ? "bg-slate-950" : "bg-slate-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    draft.featured ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Optional Case Study Details */}
            <div className="space-y-4 rounded-xl border border-slate-200/90 bg-slate-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-800">
                  Case Study Page Details (Optional)
                </p>
                {editingId !== null && (
                  <a
                    href={`/projects/${getProjectSlug(draft)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-900"
                  >
                    Open /projects/{getProjectSlug(draft)}
                    <ExternalLink size={12} aria-hidden />
                  </a>
                )}
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <TextField
                  label="Custom URL slug"
                  value={draft.slug ?? ""}
                  placeholder={getProjectSlug({ id: draft.id, title: draft.title })}
                  onChange={(slug) => setDraft({ ...draft, slug: slug || undefined })}
                />
                <TextField
                  label="Your role"
                  value={draft.role ?? ""}
                  placeholder="Lead Full-Stack Developer"
                  onChange={(role) => setDraft({ ...draft, role: role || undefined })}
                />
                <TextField
                  label="Client / Context"
                  value={draft.client ?? ""}
                  placeholder="Retail Commerce Client"
                  onChange={(client) => setDraft({ ...draft, client: client || undefined })}
                />
                <TextField
                  label="Timeline / Duration"
                  value={draft.duration ?? ""}
                  placeholder="3 months"
                  onChange={(duration) => setDraft({ ...draft, duration: duration || undefined })}
                />
              </div>

              <TextAreaField
                label="The Challenge"
                rows={2}
                value={draft.challenge ?? ""}
                placeholder="What problem or constraint did this project solve?"
                onChange={(challenge) => setDraft({ ...draft, challenge: challenge || undefined })}
              />

              <TextAreaField
                label="Architecture & Solution"
                rows={2}
                value={draft.solution ?? ""}
                placeholder="How did you design and deliver the solution?"
                onChange={(solution) => setDraft({ ...draft, solution: solution || undefined })}
              />

              <TextAreaField
                label="Key Outcomes (one bullet per line)"
                rows={3}
                value={(draft.impact ?? []).join("\n")}
                placeholder="Reduced checkout latency by 40%&#10;Automated daily reconciliation"
                onChange={(value) => {
                  const items = value
                    .split("\n")
                    .map((line) => line.trim())
                    .filter(Boolean);
                  setDraft({ ...draft, impact: items.length > 0 ? items : undefined });
                }}
              />
            </div>
          </>
        )}
      </SlideOver>

      {/* Safe Delete Confirmation Dialog */}
      <ConfirmDialog
        open={pendingDeleteIds.length > 0}
        title={
          pendingDeleteIds.length === 1
            ? "Delete this project?"
            : `Delete ${pendingDeleteIds.length} selected projects?`
        }
        description="You can undo immediately after deleting, or discard changes before publishing."
        confirmLabel={pendingDeleteIds.length === 1 ? "Delete project" : `Delete ${pendingDeleteIds.length} projects`}
        onCancel={() => setPendingDeleteIds([])}
        onConfirm={confirmDelete}
      />

      {/* Undo Toast */}
      <UndoToast
        message={undoSnapshot?.message ?? null}
        onUndo={
          undoSnapshot
            ? () => {
                onProjectsChange(undoSnapshot.projects);
                setUndoSnapshot(null);
              }
            : undefined
        }
        onDismiss={() => setUndoSnapshot(null)}
      />
    </div>
  );
}
