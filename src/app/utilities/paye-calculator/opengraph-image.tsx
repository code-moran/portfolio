import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/og-card";

export const alt = "Kenya PAYE Calculator — SHIF, NSSF, Housing Levy & Net Pay";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderOgCard({
    kicker: "Payroll Utility · Kenya",
    title: "Kenya PAYE Calculator",
    subtitle: "Estimate monthly PAYE, SHIF (2.75%), Affordable Housing Levy (1.5%), NSSF Tier I & II, and net pay.",
    footerRight: "titusnjiru.dev/utilities/paye-calculator",
  });
}
