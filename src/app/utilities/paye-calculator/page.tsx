import type { Metadata } from "next";
import Link from "next/link";
import PayeCalculator from "@/components/utilities/PayeCalculator";
import UtilityShell from "@/components/utilities/UtilityShell";
import { buildPageMetadata, buildWebApplicationJsonLd, serializeJsonLd } from "@/lib/seo";

const pageTitle = "Kenya PAYE Calculator";
const pageDescription =
  "Estimate monthly Kenya PAYE, SHIF (2.75%), Affordable Housing Levy (1.5%), NSSF Tier I & II, reliefs, deductions, and net take-home pay.";
const pagePath = "/utilities/paye-calculator";

export const metadata: Metadata = buildPageMetadata({
  title: pageTitle,
  description: pageDescription,
  path: pagePath,
  useRouteOgImage: true,
  keywords: [
    "Kenya PAYE calculator",
    "PAYE Kenya",
    "SHIF calculator",
    "housing levy calculator Kenya",
    "NSSF Tier I Tier II Kenya",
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
      "Taxable pay starts from gross monthly pay plus taxable benefits, then subtracts allowable deductions: pension contributions (NSSF plus voluntary pension, capped at KSh 30,000 per month), mortgage interest relief (capped at KSh 30,000 per month), SHIF (2.75% of gross pay, minimum KSh 300), and the Affordable Housing Levy (1.5% of gross pay).",
  },
  {
    question: "How much is SHIF and the Affordable Housing Levy in Kenya?",
    answer:
      "SHIF (Social Health Insurance Fund) is calculated at 2.75% of gross monthly salary with a minimum contribution of KSh 300. The Affordable Housing Levy is 1.5% of gross monthly salary for the employee, matched by 1.5% from the employer.",
  },
  {
    question: "How are NSSF Tier I and Tier II contributions calculated?",
    answer:
      "NSSF is calculated at 6% of pensionable pay for both employee and employer. Tier I applies to the first KSh 9,000 (up to KSh 540), and Tier II applies to pensionable earnings between KSh 9,000 and KSh 108,000 (up to KSh 5,940), for a maximum combined employee contribution of KSh 6,480 per month.",
  },
  {
    question: "What tax reliefs reduce monthly PAYE?",
    answer:
      "Resident employees receive a standard monthly personal relief of KSh 2,400 deducted directly from gross PAYE tax. Eligible life, education, or health insurance premiums also qualify for 15% insurance relief, capped at KSh 5,000 per month.",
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
        kicker="Payroll Utility"
        title="Kenya PAYE calculator"
        description="Estimate monthly PAYE and net pay using Kenya PAYE bands, personal relief, NSSF Tier I & II, SHIF, and Affordable Housing Levy assumptions."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Utilities", path: "/utilities" },
          { name: "Kenya PAYE Calculator", path: pagePath },
        ]}
      >
        <PayeCalculator />

        <section className="px-4 pb-16 sm:px-6 lg:px-8">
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
                    <strong className="text-slate-950">PAYE payable:</strong> KSh 35,927 gross tax − KSh 2,400 personal
                    relief = KSh 33,527
                  </li>
                  <li>
                    <strong className="text-slate-950">Estimated net pay:</strong> KSh 103,618 per month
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
