"use client";

import { useMemo, useState } from "react";

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Kenya statutory payroll constants (Tax Laws (Amendment) Act, 2024 & NSSF Act 2013 Year 4 — effective Feb 2026)
const PERSONAL_RELIEF = 2400;
const INSURANCE_RELIEF_RATE = 0.15;
const INSURANCE_RELIEF_CAP = 5000;
const NSSF_RATE = 0.06;
const NSSF_LOWER_EARNINGS_LIMIT = 9000;
const NSSF_UPPER_EARNINGS_LIMIT = 108000;
const SHIF_RATE = 0.0275;
const SHIF_MINIMUM = 300;
const HOUSING_LEVY_RATE = 0.015;
const PENSION_DEDUCTION_CAP = 30000;
const MORTGAGE_INTEREST_CAP = 30000;
const PRMF_DEDUCTION_CAP = 15000;
const DISABILITY_EXEMPTION_LIMIT = 150000;

const PAYE_BANDS = [
  { limit: 24000, rate: 0.1 },
  { limit: 8333, rate: 0.25 },
  { limit: 467667, rate: 0.3 },
  { limit: 300000, rate: 0.325 },
  { limit: Number.POSITIVE_INFINITY, rate: 0.35 },
];

function sanitizeAmount(value: number) {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

export default function PayeCalculator() {
  const [grossPay, setGrossPay] = useState(150000);
  const [taxableBenefits, setTaxableBenefits] = useState(0);
  const [voluntaryPensionContribution, setVoluntaryPensionContribution] = useState(0);
  const [mortgageInterest, setMortgageInterest] = useState(0);
  const [prmfContribution, setPrmfContribution] = useState(0);
  const [insurancePremium, setInsurancePremium] = useState(0);
  const [otherDeductions, setOtherDeductions] = useState(0);
  const [includeNssf, setIncludeNssf] = useState(true);
  const [includeShif, setIncludeShif] = useState(true);
  const [includeHousingLevy, setIncludeHousingLevy] = useState(true);
  const [hasDisabilityExemption, setHasDisabilityExemption] = useState(false);

  const result = useMemo(() => {
    const safeGrossPay = sanitizeAmount(grossPay);
    const safeBenefits = sanitizeAmount(taxableBenefits);
    const safeVoluntaryPension = sanitizeAmount(voluntaryPensionContribution);
    const safeMortgageInterest = sanitizeAmount(mortgageInterest);
    const safePrmf = sanitizeAmount(prmfContribution);
    const safeInsurancePremium = sanitizeAmount(insurancePremium);
    const safeOtherDeductions = sanitizeAmount(otherDeductions);

    const nssf = includeNssf
      ? calculateNssf(safeGrossPay)
      : { tierOne: 0, tierTwo: 0, employeeTotal: 0, employerTotal: 0 };

    const shif = includeShif && safeGrossPay > 0 ? Math.max(SHIF_MINIMUM, safeGrossPay * SHIF_RATE) : 0;
    const housingLevy = includeHousingLevy ? safeGrossPay * HOUSING_LEVY_RATE : 0;
    const employerHousingLevy = housingLevy;

    // Allowable pre-tax deductions under Tax Laws (Amendment) Act, 2024
    const pensionDeduction = Math.min(nssf.employeeTotal + safeVoluntaryPension, PENSION_DEDUCTION_CAP);
    const mortgageDeduction = Math.min(safeMortgageInterest, MORTGAGE_INTEREST_CAP);
    const prmfDeduction = Math.min(safePrmf, PRMF_DEDUCTION_CAP);
    const totalAllowableDeductions = shif + housingLevy + pensionDeduction + mortgageDeduction + prmfDeduction;

    const grossTaxableIncome = safeGrossPay + safeBenefits;
    const taxablePayBeforeDisability = Math.max(0, grossTaxableIncome - totalAllowableDeductions);
    const disabilityExemption = hasDisabilityExemption
      ? Math.min(taxablePayBeforeDisability, DISABILITY_EXEMPTION_LIMIT)
      : 0;
    const taxablePay = Math.max(0, taxablePayBeforeDisability - disabilityExemption);

    const grossTax = calculatePayeBeforeRelief(taxablePay);
    const personalRelief = grossTaxableIncome > 0 ? PERSONAL_RELIEF : 0;
    const insuranceRelief = Math.min(safeInsurancePremium * INSURANCE_RELIEF_RATE, INSURANCE_RELIEF_CAP);
    const totalRelief = personalRelief + insuranceRelief;
    const paye = Math.max(0, grossTax - totalRelief);

    // Cash deductions taken directly from gross pay on the payslip
    const payrollDeductionsBeforePaye =
      nssf.employeeTotal + shif + housingLevy + safeVoluntaryPension + safePrmf + safeOtherDeductions;
    const totalDeductions = payrollDeductionsBeforePaye + paye;
    const netPay = safeGrossPay - totalDeductions;

    return {
      pensionablePay: safeGrossPay,
      nssf,
      shif,
      housingLevy,
      employerHousingLevy,
      pensionDeduction,
      mortgageDeduction,
      prmfDeduction,
      totalAllowableDeductions,
      disabilityExemption,
      taxablePay,
      grossTax,
      personalRelief,
      insuranceRelief,
      totalRelief,
      paye,
      payrollDeductionsBeforePaye,
      totalDeductions,
      netPay,
    };
  }, [
    grossPay,
    hasDisabilityExemption,
    includeHousingLevy,
    includeNssf,
    includeShif,
    insurancePremium,
    mortgageInterest,
    otherDeductions,
    prmfContribution,
    taxableBenefits,
    voluntaryPensionContribution,
  ]);

  return (
    <section className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="panel p-4 sm:p-5">
          <h2 className="text-base font-semibold text-slate-950">Monthly pay details</h2>
          <div className="mt-4 space-y-3">
            <NumberField label="Gross monthly pay" value={grossPay} onChange={setGrossPay} />
            <NumberField label="Taxable non-cash benefits" value={taxableBenefits} onChange={setTaxableBenefits} />
            <NumberField
              label="Voluntary pension contribution (total pension cap KSh 30,000)"
              value={voluntaryPensionContribution}
              onChange={setVoluntaryPensionContribution}
            />
            <NumberField
              label="Mortgage interest deduction (max KSh 30,000)"
              value={mortgageInterest}
              onChange={setMortgageInterest}
            />
            <NumberField
              label="Post-Retirement Medical Fund — PRMF (max KSh 15,000)"
              value={prmfContribution}
              onChange={setPrmfContribution}
            />
            <NumberField
              label="Qualifying insurance premium (15% relief, max KSh 5,000)"
              value={insurancePremium}
              onChange={setInsurancePremium}
            />
            <NumberField
              label="Other post-tax payroll deductions (SACCO, loans)"
              value={otherDeductions}
              onChange={setOtherDeductions}
            />

            <div className="grid gap-2 pt-1 sm:grid-cols-2">
              <Toggle label="NSSF Year 4 (Tier I & II)" checked={includeNssf} onChange={setIncludeNssf} />
              <Toggle label="SHIF (2.75%, min KSh 300)" checked={includeShif} onChange={setIncludeShif} />
              <Toggle label="Housing Levy (1.5%)" checked={includeHousingLevy} onChange={setIncludeHousingLevy} />
              <Toggle
                label="Disability tax exemption (first KSh 150,000)"
                checked={hasDisabilityExemption}
                onChange={setHasDisabilityExemption}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="panel p-4 sm:p-5">
            <h2 className="text-base font-semibold text-slate-950">Estimated monthly result</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Metric label="Net pay" value={currencyFormatter.format(result.netPay)} emphasis />
              <Metric label="PAYE payable" value={currencyFormatter.format(result.paye)} />
              <Metric label="Taxable pay" value={currencyFormatter.format(result.taxablePay)} />
              <Metric label="Tax before relief" value={currencyFormatter.format(result.grossTax)} />
            </div>
          </div>

          <div className="panel p-4 sm:p-5">
            <h2 className="text-base font-semibold text-slate-950">Breakdown</h2>
            <div className="mt-3 divide-y divide-slate-200">
              <Row label="NSSF Tier I employee (6% up to KSh 9,000)" value={result.nssf.tierOne} />
              <Row label="NSSF Tier II employee (6% of KSh 9,001 – 108,000)" value={result.nssf.tierTwo} />
              <Row label="Total employee NSSF" value={result.nssf.employeeTotal} />
              <Row label="SHIF deduction (2.75%, min KSh 300)" value={result.shif} />
              <Row label="Affordable Housing Levy (1.5%)" value={result.housingLevy} />
              <Row label="Allowable pension deduction (max KSh 30,000)" value={result.pensionDeduction} />
              {result.mortgageDeduction > 0 && (
                <Row label="Allowable mortgage interest deduction (max KSh 30,000)" value={result.mortgageDeduction} />
              )}
              {result.prmfDeduction > 0 && (
                <Row label="Allowable PRMF deduction (max KSh 15,000)" value={result.prmfDeduction} />
              )}
              {result.disabilityExemption > 0 && (
                <Row label="Disability tax exemption (first KSh 150,000)" value={result.disabilityExemption} />
              )}
              <Row label="Total allowable pre-tax deductions" value={result.totalAllowableDeductions} />
              <Row label="Personal relief" value={result.personalRelief} />
              <Row label="Insurance relief (15%, max KSh 5,000)" value={result.insuranceRelief} />
              <Row label="Total tax relief" value={result.totalRelief} />
              <Row label="Total payroll deductions (incl. PAYE)" value={result.totalDeductions} />
              <Row label="Employer NSSF match (6%)" value={result.nssf.employerTotal} />
              <Row label="Employer Housing Levy match (1.5%)" value={result.employerHousingLevy} />
            </div>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            Calculated using Kenya KRA PAYE bands, the Tax Laws (Amendment) Act, 2024 (SHIF, Housing Levy, PRMF, and
            updated KSh 30,000 pension &amp; mortgage caps as allowable pre-tax deductions), and NSSF Act 2013 Year 4
            limits (effective February 2026: Tier I up to KSh 9,000; Tier II up to KSh 108,000). Confirm payroll
            treatment with KRA, NSSF, or a qualified payroll professional before filing.
          </div>
        </div>
      </div>
    </section>
  );
}

function calculateNssf(pensionablePay: number) {
  const safePay = sanitizeAmount(pensionablePay);
  const tierOnePensionablePay = Math.min(safePay, NSSF_LOWER_EARNINGS_LIMIT);
  const tierTwoPensionablePay = Math.min(
    Math.max(safePay - NSSF_LOWER_EARNINGS_LIMIT, 0),
    NSSF_UPPER_EARNINGS_LIMIT - NSSF_LOWER_EARNINGS_LIMIT,
  );
  const tierOne = tierOnePensionablePay * NSSF_RATE;
  const tierTwo = tierTwoPensionablePay * NSSF_RATE;
  const employeeTotal = tierOne + tierTwo;

  return {
    tierOne,
    tierTwo,
    employeeTotal,
    employerTotal: employeeTotal,
  };
}

function calculatePayeBeforeRelief(taxablePay: number) {
  let remaining = sanitizeAmount(taxablePay);
  let tax = 0;

  for (const band of PAYE_BANDS) {
    const amount = Math.min(remaining, band.limit);
    tax += amount * band.rate;
    remaining -= amount;

    if (remaining <= 0) {
      break;
    }
  }

  return tax;
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-700">{label}</span>
      <div className="mt-1.5 flex rounded-md border border-slate-300 bg-white focus-within:border-slate-950">
        <span className="flex items-center border-r border-slate-200 px-3 text-sm text-slate-500">KSh</span>
        <input
          type="number"
          min={0}
          value={value}
          onChange={(event) => onChange(sanitizeAmount(Number(event.target.value)))}
          className="min-w-0 flex-1 rounded-md px-3 py-1.5 text-sm text-slate-950 outline-none"
        />
      </div>
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700">
      {label}
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 accent-slate-950"
      />
    </label>
  );
}

function Metric({ label, value, emphasis = false }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div
      className={`rounded-lg border p-4 ${
        emphasis ? "border-slate-950 bg-slate-950 text-white" : "border-slate-200 bg-slate-50 text-slate-950"
      }`}
    >
      <p className={`text-sm ${emphasis ? "text-slate-300" : "text-slate-500"}`}>{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 text-sm">
      <span className="text-slate-600">{label}</span>
      <span className="font-semibold text-slate-950">{currencyFormatter.format(value)}</span>
    </div>
  );
}
