import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/seo";

type BreadcrumbItem = {
  name: string;
  path: string;
};

export default async function UtilityShell({
  kicker,
  title,
  description,
  breadcrumbs,
  children,
}: {
  kicker: string;
  title: string;
  description: string;
  breadcrumbs?: BreadcrumbItem[];
  children: React.ReactNode;
}) {
  const content = await getPortfolioContent();
  const resolvedBreadcrumbs: BreadcrumbItem[] = breadcrumbs ?? [
    { name: "Home", path: "/" },
    { name: "Utilities", path: "/utilities" },
  ];
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(resolvedBreadcrumbs, content.site.url);

  return (
    <div className="min-h-screen bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />
      <Navigation profile={content.profile} />
      <main id="main-content">
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-white pt-16">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-grid-subtle [mask-image:radial-gradient(ellipse_at_top_right,black_25%,transparent_75%)]"
          />
          <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
                {resolvedBreadcrumbs.map((crumb, index) => {
                  const isLast = index === resolvedBreadcrumbs.length - 1;
                  return (
                    <li key={crumb.path} className="inline-flex items-center gap-1.5">
                      {index > 0 && <ChevronRight size={14} className="text-slate-400" aria-hidden />}
                      {isLast ? (
                        <span aria-current="page" className="font-semibold text-slate-900">
                          {crumb.name}
                        </span>
                      ) : (
                        <Link href={crumb.path} className="text-cyan-700 transition-colors hover:text-cyan-900">
                          {crumb.name}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
            <p className="section-kicker mt-5">{kicker}</p>
            <h1 className="mt-2.5 max-w-4xl text-balance text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 max-w-3xl text-pretty text-base leading-7 text-slate-600">{description}</p>
          </div>
        </section>
        {children}
      </main>
      <Footer profile={content.profile} footer={content.footer} />
    </div>
  );
}
