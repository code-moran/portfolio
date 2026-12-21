import type { Metadata } from "next";
import Link from "next/link";
import PayeCalculator from "@/components/utilities/PayeCalculator";
import UtilityShell from "@/components/utilities/UtilityShell";
import { buildPageMetadata, buildWebApplicationJsonLd, serializeJsonLd } from "@/lib/seo";

const pageTitle = "Kenya PAYE & Consultancy Tax Calculator";
const pageDescription =
  "Estimate Kenya monthly PAYE, SHIF (2.75%), Housing Levy (1.5%), NSSF Year 4, consultancy withholding tax (5% / 20%), contract pay, and part-time secondary employment tax.";
const pagePath = "/utilities/paye-calculator";

export const metadata: Metadata = buildPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: pagePath,
  useRouteOgImage: true,
  keywords: [
    "Kenya PAYE calculator",
    "Kenya consultancy withholding tax calculator",
    "Kenya contract PAYE calculator",
    "Kenya secondary employee PAYE",
    "SHIF calculator Kenya",
    "NSSF Year 4 2026 Kenya",
    "net pay calculator Kenya",
  ],
});

const payeBandsTable = [
  { band: "First KSh 24,000", monthlyRange: "Up to KSh 24,000", rate: "10%" },
  { band: "Next KSh 8,333", monthlyRange: "KSh 24,001 – KSh 32,333", rate: "25%" },
  { band: "Next KSh 467,667", monthlyRange: "KSh 32,334 – KSh 500,000", rate: "30%" },
  { band: "Next KSh 300,000", monthlyRange: "KSh 500,001 – KSh 800,000", rate: "32.5%" },
  { band: "Above KSh 800,000", monthlyRange: "Over KSh 800,000", rate: "35%" },
];

const faqs = [
  {
    question: "How is taxable pay calculated for Kenya PAYE?",
    answer:
      "Under the Tax Laws (Amendment) Act, 2024, taxable pay starts from gross monthly pay plus taxable benefits, then subtracts allowable pre-tax deductions: pension contributions (NSSF plus voluntary pension, capped at KSh 30,000/month), mortgage interest (capped at KSh 30,000/month), Post-Retirement Medical Fund (PRMF, capped at KSh 15,000/month), SHIF (2.75% of gross pay, minimum KSh 300), and the Affordable Housing Levy (1.5% of gross pay).",
  },
  {
    question: "How much is SHIF and the Affordable Housing Levy in Kenya?",
    answer:
      "SHIF (Social Health Insurance Fund) is 2.75% of gross monthly salary with a minimum contribution of KSh 300 and no employer match. The Affordable Housing Levy is 1.5% of gross monthly salary for the employee, matched by 1.5% from the employer. Both are allowable pre-tax deductions before PAYE.",
  },
  {
    question: "How are NSSF Year 4 (2026) Tier I and Tier II contributions calculated?",
    answer:
      "Under Year 4 of the NSSF Act 2013 (effective February 2026), NSSF is 6% of pensionable pay for both employee and employer. Tier I covers the first KSh 9,000 (max KSh 540), and Tier II covers earnings from KSh 9,001 to KSh 108,000 (max KSh 5,940), for a maximum combined employee contribution of KSh 6,480 per month.",
  },
  {
    question: "What tax reliefs and exemptions reduce monthly PAYE?",
    answer:
      "Resident employees receive KSh 2,400/month in personal relief deducted from gross PAYE tax, plus 15% insurance relief on qualifying life, education, or health policies (capped at KSh 5,000/month). Qualifying Persons with Disabilities holding a KRA/NCPWD exemption certificate are exempt from PAYE on the first KSh 150,000/month of taxable income.",
  },
  {
    question: "How is consultancy, contract, and part-time pay taxed in Kenya?",
    answer:
      "Fixed-term contract employees on payroll are taxed under regular PAYE (10%–35% bands, KSh 2,400 relief, NSSF, SHIF, Housing Levy). Independent consultants billing via invoice are subject to Withholding Tax: 5% for residents (when monthly fees reach KSh 24,000, creditable as advance tax) or 20% for non-residents (final tax). Part-time secondary employment is taxed without duplicate personal relief, typically at a flat 30% or 35% marginal rate.",
  },
];

export default function PayeCalculatorPage() {
  const jsonLd = buildWebApplicationJsonLd({
    name: pageTitle,
    description: pageDescription,
    path: pagePath,
    faqs,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <UtilityShell
        kicker="Payroll & Tax Utility"
        title="Kenya PAYE & consultancy tax calculator"
        description="Estimate monthly net pay for permanent staff, fixed-term contracts, part-time/secondary jobs, and consultancy invoices under 2026 Kenya KRA rules."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Utilities", path: "/utilities" },
          { name: "Kenya PAYE Calculator", path: pagePath },
        ]}
      >
        <PayeCalculator />

        <section className="border-t border-slate-200/80 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="panel p-6">
                <h2 className="text-lg font-semibold text-slate-950">Kenya monthly PAYE tax bands</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  PAYE is applied progressively to monthly taxable pay after allowable deductions, then reduced by
                  monthly personal relief (KSh 2,400) and any qualifying insurance relief.
                </p>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                        <th className="py-2 pr-4 font-semibold">Taxable band</th>
                        <th className="py-2 pr-4 font-semibold">Monthly range</th>
                        <th className="py-2 font-semibold text-right">Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-700">
                      {payeBandsTable.map((row) => (
                        <tr key={row.band}>
                          <td className="py-2.5 pr-4 font-medium text-slate-950">{row.band}</td>
                          <td className="py-2.5 pr-4">{row.monthlyRange}</td>
                          <td className="py-2.5 text-right font-semibold text-slate-950">{row.rate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="panel p-6">
                <h2 className="text-lg font-semibold text-slate-950">Worked example: KSh 150,000 gross salary</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Assuming standard statutory deductions with no extra taxable benefits, mortgage, or insurance relief:
                </p>
                <ul className="mt-4 space-y-2 text-sm leading-6 text-slate-700">
                  <li>
                    <strong className="text-slate-950">NSSF (Tier I + II):</strong> KSh 540 + KSh 5,940 = KSh 6,480
                  </li>
                  <li>
                    <strong className="text-slate-950">SHIF (2.75%):</strong> KSh 4,125
                  </li>
                  <li>
                    <strong className="text-slate-950">Affordable Housing Levy (1.5%):</strong> KSh 2,250
                  </li>
                  <li>
                    <strong className="text-slate-950">Taxable pay:</strong> KSh 150,000 − KSh 12,855 = KSh 137,145
                  </li>
                  <li>
                    <strong className="text-slate-950">PAYE payable:</strong> KSh 35,926.85 gross tax − KSh 2,400.00
                    personal relief = KSh 33,526.85
                  </li>
                  <li>
                    <strong className="text-slate-950">Estimated net pay:</strong> KSh 103,618.15 per month
                  </li>
                </ul>
                <p className="mt-4 text-sm text-slate-600">
                  Planning how to invest part of your net pay? Try the{" "}
                  <Link
                    href="/utilities/compound-interest-calculator"
                    className="font-semibold text-cyan-700 hover:text-cyan-800"
                  >
                    Compound Interest Calculator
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
