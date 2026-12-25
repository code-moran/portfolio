import { OG_IMAGE_SIZE, renderOgCard } from "@/lib/og-card";

export const alt = "Kenya VAT & Invoice Calculator — 16% VAT & 2% WHVAT";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderOgCard({
    kicker: "Business Utility · Kenya",
    title: "Kenya VAT & Invoice Calculator",
    subtitle: "Add or extract 16% VAT, calculate 2% WHVAT & 5% consultancy WHT, and copy clean invoice totals.",
    footerRight: "titusnjiru.dev/utilities/vat-calculator",
  });
}
