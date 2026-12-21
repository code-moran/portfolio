import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Calculator, Landmark, TrendingUp } from "lucide-react";
import UtilityShell from "@/components/utilities/UtilityShell";
import { buildCollectionPageJsonLd, buildPageMetadata, serializeJsonLd } from "@/lib/seo";

const pageTitle = "Utilities";
const pageDescription = "Free mini apps and calculators for Kenya payroll, finance planning, and everyday product decisions.";
const pagePath = "/utilities";

export const metadata: Metadata = buildPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: pagePath,
  useRouteOgImage: true,
  keywords: [
    "Kenya calculators",
    "PAYE calculator",
    "compound interest calculator",
    "Titus Njiru utilities",
  ],
});

const utilities = [
  {
    title: "PAYE Calculator",
    description: "Estimate Kenya monthly PAYE, SHIF, housing levy, reliefs, deductions, and net pay.",
    href: "/utilities/paye-calculator",
    icon: Landmark,
  },
  {
    title: "Compound Interest Calculator",
    description: "Project long-term savings or investment growth with recurring contributions.",
    href: "/utilities/compound-interest-calculator",
    icon: TrendingUp,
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
        kicker="Mini Apps"
        title="Utilities for quick planning and everyday calculations."
        description="A small collection of focused tools for payroll, finance, and product planning. More utilities can be added here over time."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Utilities", path: pagePath },
        ]}
      >
        <section className="px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-5 md:grid-cols-2">
              {utilities.map(({ title, description, href, icon: Icon }) => (
                <Link key={title} href={href} className="panel-interactive group block p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="rounded-xl border border-cyan-200/80 bg-cyan-50/70 p-3 text-cyan-800">
                        <Icon size={22} aria-hidden />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold tracking-tight text-slate-950">{title}</h2>
                        <p className="mt-1.5 text-sm leading-6 text-slate-600">{description}</p>
                      </div>
                    </div>
                    <ArrowUpRight
                      size={18}
                      aria-hidden
                      className="mt-1 shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-950"
                    />
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white/80 p-6">
              <div className="flex items-start gap-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-500">
                  <Calculator size={20} aria-hidden />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-slate-950">More tools coming next</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    This hub is ready for additional mini apps such as loan amortization, VAT, currency
                    planning, and project estimators.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </UtilityShell>
    </>
  );
}
