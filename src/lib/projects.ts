import type { ProjectContent } from "@/types/portfolio";

export function slugifyProjectTitle(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getProjectSlug(project: Pick<ProjectContent, "id" | "title" | "slug">) {
  const custom = project.slug ? slugifyProjectTitle(project.slug) : "";
  if (custom) return custom;
  const fromTitle = slugifyProjectTitle(project.title);
  return fromTitle || `project-${project.id}`;
}

export function findProjectBySlug(projects: ProjectContent[], slug: string) {
  const normalized = slug.toLowerCase().trim();
  return projects.find((project) => getProjectSlug(project) === normalized) ?? null;
}

export function getRelatedProjects(projects: ProjectContent[], current: ProjectContent, limit = 3) {
  const others = projects.filter((project) => project.id !== current.id);
  const sameCategory = others.filter((project) => project.category === current.category);
  const rest = others.filter((project) => project.category !== current.category);
  return [...sameCategory, ...rest].slice(0, limit);
}

export function isRealProjectUrl(url?: string) {
  if (!url) return false;
  const trimmed = url.trim();
  return Boolean(trimmed && trimmed !== "#" && (trimmed.startsWith("https://") || trimmed.startsWith("http://")));
}
