import Link from "next/link";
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
        <section className="border-b border-slate-200 bg-white pt-16">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                {resolvedBreadcrumbs.map((crumb, index) => {
                  const isLast = index === resolvedBreadcrumbs.length - 1;
                  return (
                    <li key={crumb.path} className="inline-flex items-center gap-2">
                      {index > 0 && <span aria-hidden>/</span>}
                      {isLast ? (
                        <span aria-current="page" className="font-medium text-slate-900">
                          {crumb.name}
                        </span>
                      ) : (
                        <Link href={crumb.path} className="font-semibold text-cyan-700 hover:text-cyan-800">
                          {crumb.name}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-700">{kicker}</p>
            <h1 className="mt-2 max-w-4xl text-3xl font-semibold text-slate-950 sm:text-4xl">{title}</h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">{description}</p>
          </div>
        </section>
        {children}
      </main>
      <Footer profile={content.profile} footer={content.footer} />
    </div>
  );
}
