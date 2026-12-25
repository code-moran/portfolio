import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/og-card";

export const alt = "Kenya Loan & Mortgage Calculator — Reducing Balance & Flat Rate";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderOgCard({
    kicker: "Finance Utility · Kenya",
    title: "Loan & Mortgage Calculator",
    subtitle: "Compare reducing balance vs. flat rate repayments, extra payment savings, and amortization schedules.",
    footerRight: "titusnjiru.dev/utilities/loan-calculator",
  });
}
