import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/og-card";

export const alt = "Utilities — Free Kenya Payroll & Finance Calculators by Titus Njiru";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderOgCard({
    kicker: "Mini Apps & Utilities",
    title: "Practical Kenya Payroll & Finance Calculators",
    subtitle: "Free tools for monthly PAYE, SHIF, NSSF, housing levy, and compound interest projections.",
    footerRight: "titusnjiru.dev/utilities",
  });
}
