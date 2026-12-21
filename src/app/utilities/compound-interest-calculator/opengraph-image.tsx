import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/og-card";

export const alt = "Compound Interest Calculator — Savings & Investment Growth in KES";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderOgCard({
    kicker: "Finance Utility",
    title: "Compound Interest Calculator",
    subtitle: "Project long-term savings and investment growth with recurring monthly contributions in KES.",
    footerRight: "titusnjiru.dev/utilities/compound-interest-calculator",
  });
}
