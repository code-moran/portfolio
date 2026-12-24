import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/og-card";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { findProjectBySlug, getProjectSlug } from "@/lib/projects";

export const alt = "Project Case Study — Titus Njiru";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const content = await getPortfolioContent();
  const project = findProjectBySlug(content.projects, slug);

  if (!project) {
    return renderOgCard({
      kicker: "Portfolio Project",
      title: content.profile.name,
      subtitle: content.site.description,
      footerRight: "titusnjiru.dev",
    });
  }

  return renderOgCard({
    kicker: `${project.category} · ${project.date}`,
    title: project.title,
    subtitle: project.description,
    footerLeft: content.profile.name,
    footerRight: `titusnjiru.dev/projects/${getProjectSlug(project)}`,
  });
}
