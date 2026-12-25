import type { Metadata } from "next";
import Link from "next/link";
import LoanCalculator from "@/components/utilities/LoanCalculator";
import UtilityShell from "@/components/utilities/UtilityShell";
import { buildPageMetadata, buildWebApplicationJsonLd, serializeJsonLd } from "@/lib/seo";

const pageTitle = "Kenya Loan & Mortgage Calculator";
const pageDescription =
  "Calculate monthly Kenya loan and mortgage repayments in KES on reducing balance or flat rate, compare total interest, model extra monthly payments, and export amortization schedules.";
const pagePath = "/utilities/loan-calculator";

export const metadata: Metadata = buildPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: pagePath,
  useRouteOgImage: true,
  keywords: [
    "Kenya loan calculator",
    "mortgage calculator Kenya",
    "reducing balance loan calculator KES",
    "SACCO loan calculator Kenya",
    "amortization schedule Kenya",
  ],
});

const faqs = [
  {
    question: "What is the difference between reducing balance and flat rate loans in Kenya?",
    answer:
      "On a reducing balance loan (used by Kenyan banks, mortgages, and most SACCOs), interest is charged only on the remaining unpaid principal each month. On a flat rate loan, interest is calculated on the original loan amount for the full term, which makes the true effective annual interest rate nearly double the quoted flat rate.",
  },
  {
    question: "How does making an extra monthly payment help?",
    answer:
      "Every extra shilling paid on a reducing balance loan reduces your principal immediately, which lowers future monthly interest charges and shortens the total repayment period.",
  },
  {
    question: "Does this include bank processing fees or credit life insurance?",
    answer:
      "No. Kenyan lenders may charge appraisal/processing fees (typically 1%–3%), excise duty on fees (20%), and credit life insurance separately. Check your lender's Total Cost of Credit (TCC) disclosure before signing.",
  },
];

export default function LoanCalculatorPage() {
  const jsonLd = buildWebApplicationJsonLd({
    name: pageTitle,
    description: pageDescription,
    path: pagePath,
    dateModified: "2026-12-25",
    featureList: [
      "Reducing balance and flat-rate loan calculations in KES",
      "Extra monthly payment savings estimator (interest & months saved)",
      "Effective APR approximation for flat-rate loans",
      "Full monthly amortization schedule and CSV export",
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
        kicker="Finance Utility"
        title="Kenya loan & mortgage calculator"
        description="Compare reducing balance vs. flat-rate monthly payments, see how extra payments cut interest, and export your amortization schedule."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Utilities", path: "/utilities" },
          { name: "Loan & Mortgage Calculator", path: pagePath },
        ]}
      >
        <LoanCalculator />

        <section className="border-t border-slate-200/80 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="mx-auto max-w-7xl space-y-6">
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
                Checking if a monthly installment fits your take-home salary? Try the{" "}
                <Link href="/utilities/paye-calculator" className="font-semibold text-cyan-700 hover:text-cyan-800">
                  Kenya PAYE Calculator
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
