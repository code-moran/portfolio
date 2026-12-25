import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/og-card";

export const alt = "Software Project & Freelance Rate Estimator — KES & USD";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderOgCard({
    kicker: "Consulting Utility",
    title: "Project & Day-Rate Estimator",
    subtitle: "Build phase-by-phase software quotes in KES or USD, or reverse-calculate your consulting day rate.",
    footerRight: "titusnjiru.dev/utilities/project-estimator",
  });
}
