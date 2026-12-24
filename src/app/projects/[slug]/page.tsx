import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, ChevronRight, ExternalLink, Github, Layers, Mail, Tag } from "lucide-react";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { findProjectBySlug, getProjectSlug, getRelatedProjects, isRealProjectUrl } from "@/lib/projects";
import { absoluteUrl, buildBreadcrumbJsonLd, buildPageMetadata, getSiteUrl, serializeJsonLd } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const content = await getPortfolioContent();
  return content.projects.map((project) => ({
    slug: getProjectSlug(project),
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const content = await getPortfolioContent();
  const project = findProjectBySlug(content.projects, slug);

  if (!project) {
    return buildPageMetadata({
      title: "Project not found",
      description: "The requested project case study could not be found.",
      path: `/projects/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: `${project.title} — ${project.category}`,
    description: project.description,
    path: `/projects/${getProjectSlug(project)}`,
    useRouteOgImage: true,
    siteName: content.site.name,
    keywords: [project.title, project.category, ...project.technologies, content.profile.name],
  });
}

export default async function ProjectDetailsPage({ params }: Props) {
  const { slug } = await params;
  const content = await getPortfolioContent();
  const project = findProjectBySlug(content.projects, slug);

  if (!project) {
    notFound();
  }

  const projectSlug = getProjectSlug(project);
  const projectPath = `/projects/${projectSlug}`;
  const baseUrl = getSiteUrl(content.site.url);
  const relatedProjects = getRelatedProjects(content.projects, project, 3);
  const hasLive = isRealProjectUrl(project.live);
  const hasGithub = isRealProjectUrl(project.github);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Projects", path: "/#projects" },
      { name: project.title, path: projectPath },
    ],
    content.site.url,
  );

  const projectJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${absoluteUrl(projectPath, content.site.url)}#project`,
    name: project.title,
    description: project.description,
    url: absoluteUrl(projectPath, content.site.url),
    datePublished: project.date,
    genre: project.category,
    keywords: project.technologies.join(", "),
    ...(project.image ? { image: absoluteUrl(project.image, content.site.url) } : {}),
    author: { "@id": `${baseUrl}/#person` },
    creator: { "@id": `${baseUrl}/#person` },
    isPartOf: { "@id": `${baseUrl}/#website` },
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(projectJsonLd) }}
      />

      <Navigation profile={content.profile} />

      <main id="main-content">
        {/* Hero Header */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-white pt-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-grid-subtle [mask-image:radial-gradient(ellipse_at_top_right,black_25%,transparent_75%)]"
          />
          <div className="relative mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
                <li className="inline-flex items-center gap-1.5">
                  <Link href="/" className="text-cyan-700 transition-colors hover:text-cyan-900">
                    Home
                  </Link>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <ChevronRight size={14} className="text-slate-400" aria-hidden />
                  <Link href="/#projects" className="text-cyan-700 transition-colors hover:text-cyan-900">
                    Projects
                  </Link>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <ChevronRight size={14} className="text-slate-400" aria-hidden />
                  <span aria-current="page" className="font-semibold text-slate-900">
                    {project.title}
                  </span>
                </li>
              </ol>
            </nav>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200/80 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-900">
                <Tag size={12} aria-hidden />
                {project.category}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-medium text-slate-600">
                <Calendar size={12} aria-hidden />
                {project.date}
              </span>
              {project.featured && (
                <span className="rounded-full bg-slate-950 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-200">
                  Featured
                </span>
              )}
            </div>

            <h1 className="mt-4 max-w-4xl text-balance text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
              {project.title}
            </h1>

            <p className="mt-4 max-w-3xl text-pretty text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              {project.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {hasLive && (
                <a href={project.live} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  <ExternalLink size={16} aria-hidden />
                  Open live project
                </a>
              )}
              {hasGithub && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  <Github size={16} aria-hidden />
                  View source code
                </a>
              )}
              <Link href="/#projects" className="btn-secondary">
                <ArrowLeft size={16} aria-hidden />
                All projects
              </Link>
            </div>

            {/* Project Metadata Strip */}
            <dl className="mt-8 grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-6 sm:grid-cols-4">
              <MetaItem label="Role" value={project.role || content.profile.role} />
              <MetaItem label="Category" value={project.category} />
              <MetaItem label="Year" value={project.date} />
              <MetaItem label={project.duration ? "Timeline" : "Client"} value={project.duration || project.client || "Production System"} />
            </dl>
          </div>
        </section>

        {/* Cover Image + Case Study Body */}
        <section className="px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="mx-auto max-w-5xl space-y-6">
            {project.image && (
              <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_36px_-20px_rgba(15,23,42,0.22)]">
                <div className="relative aspect-[16/9] w-full bg-slate-100">
                  <Image
                    src={getOptimizedImageUrl(project.image, { width: 1440 })}
                    alt={`${project.title} preview`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 960px"
                    className="object-cover"
                  />
                </div>
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
              <div className="space-y-6">
                {project.challenge && (
                  <article className="panel p-6">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-cyan-700">
                      01 · The Challenge
                    </p>
                    <p className="mt-3 text-base leading-7 text-slate-700">{project.challenge}</p>
                  </article>
                )}

                {project.solution && (
                  <article className="panel p-6">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-cyan-700">
                      02 · Architecture &amp; Solution
                    </p>
                    <p className="mt-3 text-base leading-7 text-slate-700">{project.solution}</p>
                  </article>
                )}

                {!project.challenge && !project.solution && (
                  <article className="panel p-6">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-cyan-700">
                      Project Overview
                    </p>
                    <p className="mt-3 text-base leading-7 text-slate-700">{project.description}</p>
                    <p className="mt-4 text-sm leading-6 text-slate-600">
                      Built with a focus on clear workflows, maintainable architecture, and dependable performance
                      using {project.technologies.join(", ")}.
                    </p>
                  </article>
                )}

                {project.impact && project.impact.length > 0 && (
                  <article className="panel p-6">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-cyan-700">
                      Key Outcomes
                    </p>
                    <ul className="mt-4 space-y-2.5">
                      {project.impact.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-slate-700">
                          <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-cyan-700" aria-hidden />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                )}
              </div>

              {/* Sidebar */}
              <aside className="space-y-5">
                <div className="panel p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
                    <Layers size={16} className="text-cyan-700" aria-hidden />
                    <h2>Technology Stack</h2>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span key={tech} className="pill">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-900 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 p-5 text-white shadow-sm">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-300">
                    Work Together
                  </p>
                  <h2 className="mt-2 text-lg font-bold tracking-tight">Building a similar system?</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    Share your goals, constraints, and timeline and let&apos;s scope a practical path to launch.
                  </p>
                  <div className="mt-5 flex flex-col gap-2.5">
                    <Link
                      href="/#contact"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-cyan-50"
                    >
                      <Mail size={15} aria-hidden />
                      Start a conversation
                    </Link>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* Related Projects */}
        {relatedProjects.length > 0 && (
          <section className="border-t border-slate-200/80 bg-white px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="section-kicker">Keep Exploring</p>
                  <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950">More projects</h2>
                </div>
                <Link
                  href="/#projects"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-700 hover:text-cyan-900"
                >
                  View all
                  <ArrowRight size={15} aria-hidden />
                </Link>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {relatedProjects.map((item) => (
                  <Link
                    key={item.id}
                    href={`/projects/${getProjectSlug(item)}`}
                    className="panel-interactive group flex flex-col justify-between p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                          {item.category}
                        </span>
                        <span className="font-mono">{item.date}</span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-slate-950 group-hover:text-cyan-800">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600">{item.description}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-cyan-700">
                      Read details
                      <ArrowRight size={13} aria-hidden />
                    </span>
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

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5">
      <dt className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</dt>
      <dd className="mt-1 truncate text-sm font-semibold text-slate-950">{value}</dd>
    </div>
  );
}
