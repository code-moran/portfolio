import type { Metadata } from "next";
import Link from "next/link";
import UtilityShell from "@/components/utilities/UtilityShell";
import VatCalculator from "@/components/utilities/VatCalculator";
import { buildPageMetadata, buildWebApplicationJsonLd, serializeJsonLd } from "@/lib/seo";

const pageTitle = "Kenya VAT & Invoice Calculator (16% & 2% WHVAT)";
const pageDescription =
  "Add or extract 16% Kenya VAT, calculate 2% Withholding VAT (WHVAT) and 5% resident consultancy withholding tax, and copy ready-to-send eTIMS invoice totals.";
const pagePath = "/utilities/vat-calculator";

export const metadata: Metadata = buildPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: pagePath,
  useRouteOgImage: true,
  keywords: [
    "Kenya VAT calculator",
    "16% VAT calculator Kenya",
    "extract VAT Kenya",
    "2% withholding VAT calculator Kenya",
    "WHVAT calculator KRA",
  ],
});

const faqs = [
  {
    question: "How do I extract 16% VAT from a VAT-inclusive price in Kenya?",
    answer:
      "Divide the VAT-inclusive total by 1.16 to get the net pre-tax amount, then subtract the net amount from the gross total to get the 16% VAT portion. For example, KSh 116,000 inclusive contains KSh 100,000 net and KSh 16,000 VAT.",
  },
  {
    question: "How does 2% Withholding VAT (WHVAT) work in Kenya?",
    answer:
      "When billing a KRA-appointed Withholding VAT agent (such as government bodies and designated large corporates), the buyer withholds 2% of the net taxable value and remits it directly to KRA on your behalf. You then remit the remaining 14% VAT balance when filing your monthly VAT return.",
  },
  {
    question: "Who must register for VAT in Kenya?",
    answer:
      "Businesses and consultants making taxable supplies of KSh 5,000,000 or more within any 12-month period are required to register for VAT and issue KRA eTIMS-compliant tax invoices.",
  },
];

export default function VatCalculatorPage() {
  const jsonLd = buildWebApplicationJsonLd({
    name: pageTitle,
    description: pageDescription,
    path: pagePath,
    dateModified: "2026-12-25",
    featureList: [
      "Add 16% Kenya VAT to net amounts or extract VAT from inclusive totals",
      "2% Withholding VAT (WHVAT) deduction and 14% net VAT remittance calculation",
      "Optional 5% resident consultancy withholding tax calculation",
      "1-click invoice summary copy",
    ],
    faqs,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <UtilityShell
        kicker="Business Utility"
        title="Kenya VAT & invoice calculator"
        description="Add or extract 16% Kenya VAT, factor in 2% Withholding VAT (WHVAT) or 5% consultancy WHT, and see the exact cash payable by your client."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Utilities", path: "/utilities" },
          { name: "VAT & Invoice Calculator", path: pagePath },
        ]}
      >
        <VatCalculator />

        <section className="border-t border-slate-200/80 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="mx-auto max-w-7xl">
            <div className="panel p-6">
              <h2 className="text-lg font-semibold text-slate-950">Frequently asked questions</h2>
              <dl className="mt-4 grid gap-6 md:grid-cols-3">
                {faqs.map((faq) => (
                  <div key={faq.question}>
                    <dt className="text-sm font-semibold text-slate-950">{faq.question}</dt>
                    <dd className="mt-1.5 text-sm leading-6 text-slate-600">{faq.answer}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 text-sm text-slate-600">
                Billing a client for software or consulting work? Build a phase-by-phase quote in the{" "}
                <Link href="/utilities/project-estimator" className="font-semibold text-cyan-700 hover:text-cyan-800">
                  Project &amp; Rate Estimator
                </Link>
                .
              </p>
            </div>
          </div>
        </section>
      </UtilityShell>
    </>
  );
}
