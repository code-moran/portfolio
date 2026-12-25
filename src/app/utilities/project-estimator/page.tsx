import type { Metadata } from "next";
import Link from "next/link";
import ProjectEstimator from "@/components/utilities/ProjectEstimator";
import UtilityShell from "@/components/utilities/UtilityShell";
import { buildPageMetadata, buildWebApplicationJsonLd, serializeJsonLd } from "@/lib/seo";

const pageTitle = "Software Project & Freelance Rate Estimator";
const pageDescription =
  "Estimate software and consulting project quotes by phase with contingency buffer and optional 16% VAT in KES or USD, or reverse-calculate your freelance day and hourly rate.";
const pagePath = "/utilities/project-estimator";

export const metadata: Metadata = buildPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: pagePath,
  useRouteOgImage: true,
  keywords: [
    "software project estimator",
    "freelance day rate calculator Kenya",
    "consulting quote calculator KES USD",
    "web development cost estimator",
  ],
});

const faqs = [
  {
    question: "Why add a 10%–20% contingency buffer to software quotes?",
    answer:
      "Even well-scoped software builds encounter third-party API quirks, review cycles, or minor requirement shifts. A 15% buffer protects delivery quality without padding individual task estimates.",
  },
  {
    question: "How many billable days per month should freelancers plan for?",
    answer:
      "Full-time independent consultants rarely bill all 21–22 working days in a month once you account for client discovery, proposals, admin, and leave. Planning around 14–16 billable days per month yields a sustainable day rate.",
  },
  {
    question: "Can I estimate in both KES and USD?",
    answer:
      "Yes — switch between KES and USD at the top to quote local Kenyan clients or international remote engagements cleanly.",
  },
];

export default function ProjectEstimatorPage() {
  const jsonLd = buildWebApplicationJsonLd({
    name: pageTitle,
    description: pageDescription,
    path: pagePath,
    category: "BusinessApplication",
    dateModified: "2026-12-25",
    featureList: [
      "Phase-by-phase software & consulting quote builder in KES and USD",
      "Configurable contingency buffer, weekly capacity timeline, and 16% VAT toggle",
      "Reverse freelance day-rate and hourly-rate calculator",
      "1-click copy client quote summary",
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
        kicker="Consulting Utility"
        title="Software project & rate estimator"
        description="Build phase-by-phase project quotes in KES or USD with contingency and VAT, or reverse-calculate a sustainable freelance day rate."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Utilities", path: "/utilities" },
          { name: "Project & Rate Estimator", path: pagePath },
        ]}
      >
        <ProjectEstimator />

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
                Need to add 16% VAT or 2% WHVAT to your final invoice? Use the{" "}
                <Link href="/utilities/vat-calculator" className="font-semibold text-cyan-700 hover:text-cyan-800">
                  Kenya VAT &amp; Invoice Calculator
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
