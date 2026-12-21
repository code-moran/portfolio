import type { Metadata } from "next";
import Link from "next/link";
import CompoundInterestCalculator from "@/components/utilities/CompoundInterestCalculator";
import UtilityShell from "@/components/utilities/UtilityShell";
import { buildPageMetadata, buildWebApplicationJsonLd, serializeJsonLd } from "@/lib/seo";

const pageTitle = "Compound Interest Calculator";
const pageDescription =
  "Project Kenya investment growth in KES with compound interest, 15% MMF / 5% SACCO / 0% IFB withholding tax, inflation adjustment, contribution step-ups, goal planning, and CSV export.";
const pagePath = "/utilities/compound-interest-calculator";

export const metadata: Metadata = buildPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: pagePath,
  useRouteOgImage: true,
  keywords: [
    "compound interest calculator",
    "compound interest calculator Kenya",
    "investment growth calculator",
    "savings projection KES",
    "recurring contributions",
  ],
});

const faqs = [
  {
    question: "How does compound interest work with monthly contributions?",
    answer:
      "Your initial deposit earns interest each compounding period, and every recurring contribution you add also begins earning interest in subsequent periods. Over long time horizons, interest earned on previous interest accounts for a growing share of your total balance.",
  },
  {
    question: "Does compounding frequency make a difference?",
    answer:
      "Yes. More frequent compounding (such as monthly or daily rather than annually) adds earned interest to your balance sooner, which slightly increases your effective annual yield for the same nominal interest rate.",
  },
  {
    question: "How does inflation adjustment work in this calculator?",
    answer:
      "When inflation adjustment is enabled, the calculator discounts the nominal future value by (1 + inflation rate)^years to show its equivalent purchasing power in today's KES, and computes your real annual return using the Fisher equation: ((1 + nominal rate) / (1 + inflation rate)) − 1. Withholding tax and fund management fees are still excluded.",
  },
  {
    question: "How much can KSh 10,000 per month grow in 10 years at 12%?",
    answer:
      "Starting with KSh 100,000 and contributing KSh 10,000 per month at 12% annual interest compounded monthly grows to approximately KSh 2,630,426 after 10 years — KSh 1,300,000 in total contributions plus KSh 1,330,426 in compound interest.",
  },
];

export default function CompoundInterestCalculatorPage() {
  const jsonLd = buildWebApplicationJsonLd({
    name: pageTitle,
    description: pageDescription,
    path: pagePath,
    dateModified: "2026-12-21",
    featureList: [
      "Compound interest projection and reverse target-goal planner in KES",
      "Kenya asset presets for MMF (15% WHT), SACCO (5% WHT), Tax-Free IFB (0% WHT), and Index Funds",
      "Withholding tax, annual management fee drag, and inflation-adjusted real purchasing power",
      "Annual contribution step-up, start/end deposit timing, and annual/quarterly/monthly/daily compounding",
      "Interactive growth chart, year-by-year schedule, shareable scenario links, and CSV export",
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
        title="Compound interest calculator"
        description="Forecast how an initial amount and recurring contributions may grow over time with compounding."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Utilities", path: "/utilities" },
          { name: "Compound Interest Calculator", path: pagePath },
        ]}
      >
        <CompoundInterestCalculator />

        <section className="border-t border-slate-200/80 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="panel p-6">
                <h2 className="text-lg font-semibold text-slate-950">How compound interest is calculated</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  For an initial principal <strong className="text-slate-950">P</strong>, nominal annual rate{" "}
                  <strong className="text-slate-950">r</strong>, compounding frequency{" "}
                  <strong className="text-slate-950">n</strong> per year, period contribution{" "}
                  <strong className="text-slate-950">PMT</strong>, and duration{" "}
                  <strong className="text-slate-950">t</strong> years, the future value combines compounded principal
                  and the future value of an ordinary annuity:
                </p>
                <p className="mt-4 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm text-slate-900">
                  FV = P(1 + r/n)^(nt) + PMT × [((1 + r/n)^(nt) − 1) / (r/n)]
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  This is useful for modeling money market funds (MMFs), SACCO deposits, Treasury bills/bonds
                  reinvestment, and long-term retirement or education goals.
                </p>
              </div>

              <div className="panel p-6">
                <h2 className="text-lg font-semibold text-slate-950">Worked example in KES</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  With an initial deposit of KSh 100,000, monthly contributions of KSh 10,000, and a 12% annual rate
                  compounded monthly for 10 years (120 months):
                </p>
                <ul className="mt-4 space-y-2 text-sm leading-6 text-slate-700">
                  <li>
                    <strong className="text-slate-950">Total invested:</strong> KSh 1,300,000 (KSh 100,000 initial + KSh
                    1,200,000 contributed)
                  </li>
                  <li>
                    <strong className="text-slate-950">Interest earned:</strong> KSh 1,330,426
                  </li>
                  <li>
                    <strong className="text-slate-950">Projected future value (nominal):</strong> KSh 2,630,426
                  </li>
                  <li>
                    <strong className="text-slate-950">Today&apos;s purchasing power (at 5.5% inflation):</strong>{" "}
                    approx. KSh 1,539,932 (6.16% real annual return)
                  </li>
                </ul>
                <p className="mt-4 text-sm text-slate-600">
                  Estimating your monthly take-home pay first? Use the{" "}
                  <Link href="/utilities/paye-calculator" className="font-semibold text-cyan-700 hover:text-cyan-800">
                    Kenya PAYE Calculator
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="panel p-6">
              <h2 className="text-lg font-semibold text-slate-950">Frequently asked questions</h2>
              <dl className="mt-4 grid gap-6 md:grid-cols-2">
                {faqs.map((faq) => (
                  <div key={faq.question}>
                    <dt className="text-sm font-semibold text-slate-950">{faq.question}</dt>
                    <dd className="mt-1.5 text-sm leading-6 text-slate-600">{faq.answer}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </UtilityShell>
    </>
  );
}
