import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/og-card";

export const alt = "Blog — Writing on Software Systems & Kenya Finance by Titus Njiru";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderOgCard({
    kicker: "Blog & Engineering Notes",
    title: "Software Systems, Architecture & Kenya Finance",
    subtitle: "Practical essays and technical guides by Titus Njiru.",
    footerRight: "titusnjiru.dev/blog",
  });
}
