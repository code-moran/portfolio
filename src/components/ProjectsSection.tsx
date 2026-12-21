"use client";

import { Calendar, ExternalLink, Github, Tag } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import type { ProjectContent, ProjectsSectionContent } from "@/types/portfolio";

export default function ProjectsSection({
  section,
  projects,
}: {
  section: ProjectsSectionContent;
  projects: ProjectContent[];
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((project) => project.category)))],
    [projects],
  );

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") {
      return projects;
    }

    return projects.filter((project) => project.category === selectedCategory);
  }, [projects, selectedCategory]);

  const featuredProjects = filteredProjects.filter((project) => project.featured);
  const otherProjects = filteredProjects.filter((project) => !project.featured);

  return (
    <section id="projects" className="section-padding border-y border-slate-200/80 bg-white">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="section-kicker">{section.kicker}</p>
            <h2 className="section-title">{section.headline}</h2>
            <p className="section-copy">{section.body}</p>
          </div>

          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/90 bg-slate-50 p-1.5 lg:max-w-lg lg:justify-end"
          >
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    active
                      ? "bg-slate-950 text-white shadow-xs"
                      : "text-slate-600 hover:bg-white hover:text-slate-950"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {featuredProjects.length > 0 && (
          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {featuredProjects.map((project) => (
              <article key={project.id} className="panel-interactive group overflow-hidden">
                <div className="relative h-64 overflow-hidden border-b border-slate-200/80 bg-slate-100">
                  <Image
                    src={project.image ?? "/project3.jpg"}
                    alt={project.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-slate-950/80 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-200 backdrop-blur-sm">
                    Featured
                  </span>
                </div>

                <div className="p-6 sm:p-7">
                  <ProjectMeta category={project.category} date={project.date} />
                  <h3 className="mt-4 text-xl font-bold tracking-tight text-slate-950">{project.title}</h3>
                  <p className="mt-2.5 leading-7 text-slate-600">{project.description}</p>
                  <ProjectTech technologies={project.technologies} />
                  <ProjectLinks title={project.title} github={project.github} live={project.live} />
                </div>
              </article>
            ))}
          </div>
        )}

        {otherProjects.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {otherProjects.map((project) => (
              <article key={project.id} className="panel-interactive flex flex-col p-6">
                <ProjectMeta category={project.category} date={project.date} />
                <h3 className="mt-4 text-lg font-bold tracking-tight text-slate-950">{project.title}</h3>
                <p className="mt-2.5 flex-1 text-sm leading-6 text-slate-600">{project.description}</p>
                <ProjectTech technologies={project.technologies.slice(0, 4)} />
                <ProjectLinks title={project.title} github={project.github} live={project.live} compact />
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ProjectMeta({ category, date }: { category: string; date: string }) {
  return (
    <div className="flex items-center justify-between gap-4 text-xs font-medium text-slate-500">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
        <Tag size={13} aria-hidden />
        {category}
      </span>
      <span className="inline-flex items-center gap-1.5 font-mono">
        <Calendar size={13} aria-hidden />
        {date}
      </span>
    </div>
  );
}

function ProjectTech({ technologies }: { technologies: string[] }) {
  return (
    <div className="mt-5 flex flex-wrap gap-1.5">
      {technologies.map((tech) => (
        <span key={tech} className="pill">
          {tech}
        </span>
      ))}
    </div>
  );
}

function isValidProjectUrl(url: string) {
  const trimmed = url.trim();
  return Boolean(trimmed && trimmed !== "#");
}

function ProjectLinks({
  title,
  github,
  live,
  compact = false,
}: {
  title: string;
  github: string;
  live: string;
  compact?: boolean;
}) {
  const hasGithub = isValidProjectUrl(github);
  const hasLive = isValidProjectUrl(live);

  if (!hasGithub && !hasLive) {
    return null;
  }

  return (
    <div className={`flex flex-wrap gap-2.5 border-t border-slate-100 pt-4 ${compact ? "mt-5" : "mt-6"}`}>
      {hasGithub && (
        <a
          href={github}
          target={github.startsWith("http") ? "_blank" : undefined}
          rel={github.startsWith("http") ? "noopener noreferrer" : undefined}
          aria-label={`View ${title} source code`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
        >
          <Github size={14} aria-hidden />
          Code
        </a>
      )}
      {hasLive && (
        <a
          href={live}
          target={live.startsWith("http") ? "_blank" : undefined}
          rel={live.startsWith("http") ? "noopener noreferrer" : undefined}
          aria-label={`Open ${title} live site`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
        >
          <ExternalLink size={14} aria-hidden />
          Live
        </a>
      )}
    </div>
  );
}
