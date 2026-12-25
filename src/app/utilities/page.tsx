import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Briefcase, Home, Landmark, Receipt, TrendingUp } from "lucide-react";
import UtilityShell from "@/components/utilities/UtilityShell";
import { buildCollectionPageJsonLd, buildPageMetadata, serializeJsonLd } from "@/lib/seo";

const pageTitle = "Utilities";
const pageDescription =
  "Free calculators and mini apps for Kenya PAYE & consultancy tax, compound interest, loan & mortgage amortization, 16% VAT invoicing, and consulting project estimates.";
const pagePath = "/utilities";

export const metadata: Metadata = buildPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: pagePath,
  useRouteOgImage: true,
  keywords: [
    "Kenya calculators",
    "Kenya PAYE calculator",
    "compound interest calculator KES",
    "Kenya loan calculator",
    "Kenya VAT calculator",
    "software project estimator",
  ],
});

const utilities = [
  {
    title: "Kenya PAYE & Consultancy Tax Calculator",
    tag: "Payroll & Tax",
    description:
      "Estimate 2026 Kenya monthly PAYE, NSSF Year 4, SHIF (2.75%), Housing Levy, part-time secondary PAYE, and 5%/20% consultancy withholding tax.",
    href: "/utilities/paye-calculator",
    icon: Landmark,
  },
  {
    title: "Compound Interest & Inflation Calculator",
    tag: "Investing",
    description:
      "Project savings and MMF/SACCO/IFB growth with WHT, inflation adjustment, step-up contributions, goal planning, and CSV export.",
    href: "/utilities/compound-interest-calculator",
    icon: TrendingUp,
  },
  {
    title: "Loan & Mortgage Amortization Calculator",
    tag: "Borrowing",
    description:
      "Compare reducing balance vs. flat-rate monthly payments in KES, model extra monthly payments, and export full schedules.",
    href: "/utilities/loan-calculator",
    icon: Home,
  },
  {
    title: "Kenya VAT & Invoice Calculator",
    tag: "Invoicing",
    description:
      "Add or extract 16% Kenya VAT, factor in 2% Withholding VAT (WHVAT) and 5% consultancy WHT, and copy invoice totals.",
    href: "/utilities/vat-calculator",
    icon: Receipt,
  },
  {
    title: "Software Project & Rate Estimator",
    tag: "Consulting",
    description:
      "Scope phase-by-phase software quotes in KES or USD with contingency and VAT, or reverse-calculate your freelance day rate.",
    href: "/utilities/project-estimator",
    icon: Briefcase,
  },
];

export default function UtilitiesPage() {
  const jsonLd = buildCollectionPageJsonLd({
    name: pageTitle,
    description: pageDescription,
    path: pagePath,
    items: utilities.map((utility) => ({
      name: utility.title,
      description: utility.description,
      path: utility.href,
    })),
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <UtilityShell
        kicker="Mini Apps & Calculators"
        title="Practical tools for Kenya payroll, finance, and consulting."
        description="A growing collection of fast, free calculators built for everyday financial decisions, invoicing, and software project planning."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Utilities", path: pagePath },
        ]}
      >
        <section className="px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {utilities.map(({ title, tag, description, href, icon: Icon }) => (
                <Link key={title} href={href} className="panel-interactive group flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="rounded-xl border border-cyan-200/80 bg-cyan-50/70 p-3 text-cyan-800">
                        <Icon size={21} aria-hidden />
                      </div>
                      <ArrowUpRight
                        size={18}
                        aria-hidden
                        className="mt-1 shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-950"
                      />
                    </div>
                    <span className="mt-4 inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-600">
                      {tag}
                    </span>
                    <h2 className="mt-2.5 text-lg font-bold tracking-tight text-slate-950 group-hover:text-cyan-800">
                      {title}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </UtilityShell>
    </>
  );
}
