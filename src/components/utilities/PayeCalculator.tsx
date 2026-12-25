"use client";

import { ArrowDown, ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";

type EngagementType = "permanent" | "contract" | "part-time" | "consultancy";

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Kenya statutory payroll & tax constants
// Tax Laws (Amendment) Act, 2024 & NSSF Act 2013 Year 4 (effective Feb 2026)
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

// Consultancy Withholding Tax (WHT) constants
const RESIDENT_WHT_RATE = 0.05;
const NON_RESIDENT_WHT_RATE = 0.2;
const RESIDENT_WHT_THRESHOLD = 24000;
const VAT_RATE = 0.16;

const ENGAGEMENT_MODES: Array<{
  id: EngagementType;
  label: string;
  shortNote: string;
}> = [
  {
    id: "permanent",
    label: "Permanent",
    shortNote: "Standard monthly employment payroll with progressive PAYE bands (10%–35%), personal relief, NSSF, SHIF, and Housing Levy.",
  },
  {
    id: "contract",
    label: "Contract",
    shortNote: "Fixed-term employment contract on payroll (same statutory PAYE, NSSF, SHIF, and Housing Levy as permanent staff). For invoiced independent services, use Consultancy.",
  },
  {
    id: "part-time",
    label: "Part-Time",
    shortNote: "Choose whether this is your primary employment (progressive bands + KSh 2,400 relief) or a secondary job (flat 30% or 35% marginal rate with no duplicate personal relief).",
  },
  {
    id: "consultancy",
    label: "Consultancy",
    shortNote: "Independent professional/consultancy invoices taxed via Withholding Tax: 5% for residents (if ≥ KSh 24,000/month, non-final advance tax) or 20% for non-residents (final tax).",
  },
];

const SALARY_PRESETS = [
  { label: "50k", value: 50000 },
  { label: "100k", value: 100000 },
  { label: "150k", value: 150000 },
  { label: "300k", value: 300000 },
  { label: "500k", value: 500000 },
];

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
  const [engagementType, setEngagementType] = useState<EngagementType>("permanent");

  // Shared / payroll inputs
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
  const [showOptionalDeductions, setShowOptionalDeductions] = useState(false);

  const activeOptionalCount = [
    taxableBenefits,
    voluntaryPensionContribution,
    mortgageInterest,
    prmfContribution,
    insurancePremium,
    otherDeductions,
  ].filter((amount) => amount > 0).length;

  // Part-time / secondary employment options
  const [isSecondaryEmployment, setIsSecondaryEmployment] = useState(true);
  const [secondaryTaxRate, setSecondaryTaxRate] = useState<0.3 | 0.35>(0.3);

  // Consultancy / WHT options
  const [isResidentConsultant, setIsResidentConsultant] = useState(true);
  const [isVatRegistered, setIsVatRegistered] = useState(false);
  const [businessExpenses, setBusinessExpenses] = useState(0);
  const [includeConsultantShif, setIncludeConsultantShif] = useState(false);

  const activeMode = ENGAGEMENT_MODES.find((mode) => mode.id === engagementType) ?? ENGAGEMENT_MODES[0];

  const payrollResult = useMemo(() => {
    const safeGrossPay = sanitizeAmount(grossPay);
    const safeBenefits = sanitizeAmount(taxableBenefits);
    const safeVoluntaryPension = sanitizeAmount(voluntaryPensionContribution);
    const safeMortgageInterest = sanitizeAmount(mortgageInterest);
    const safePrmf = sanitizeAmount(prmfContribution);
    const safeInsurancePremium = sanitizeAmount(insurancePremium);
    const safeOtherDeductions = sanitizeAmount(otherDeductions);

    const isSecondary = engagementType === "part-time" && isSecondaryEmployment;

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
    const disabilityExemption =
      !isSecondary && hasDisabilityExemption
        ? Math.min(taxablePayBeforeDisability, DISABILITY_EXEMPTION_LIMIT)
        : 0;
    const taxablePay = Math.max(0, taxablePayBeforeDisability - disabilityExemption);

    const grossTax = isSecondary ? taxablePay * secondaryTaxRate : calculatePayeBeforeRelief(taxablePay);
    const personalRelief = !isSecondary && grossTaxableIncome > 0 ? PERSONAL_RELIEF : 0;
    const insuranceRelief = !isSecondary
      ? Math.min(safeInsurancePremium * INSURANCE_RELIEF_RATE, INSURANCE_RELIEF_CAP)
      : 0;
    const totalRelief = personalRelief + insuranceRelief;
    const paye = Math.max(0, grossTax - totalRelief);

    const payrollDeductionsBeforePaye =
      nssf.employeeTotal + shif + housingLevy + safeVoluntaryPension + safePrmf + safeOtherDeductions;
    const totalDeductions = payrollDeductionsBeforePaye + paye;
    const netPay = safeGrossPay - totalDeductions;

    const effectiveTaxRate = safeGrossPay > 0 ? (paye / safeGrossPay) * 100 : 0;
    const netShare = safeGrossPay > 0 ? Math.max(0, Math.min(100, (netPay / safeGrossPay) * 100)) : 0;
    const payeShare = safeGrossPay > 0 ? Math.max(0, Math.min(100 - netShare, (paye / safeGrossPay) * 100)) : 0;
    const otherShare = Math.max(0, 100 - netShare - payeShare);

    return {
      isSecondary,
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
      effectiveTaxRate,
      netShare,
      payeShare,
      otherShare,
    };
  }, [
    engagementType,
    grossPay,
    hasDisabilityExemption,
    includeHousingLevy,
    includeNssf,
    includeShif,
    insurancePremium,
    isSecondaryEmployment,
    mortgageInterest,
    otherDeductions,
    prmfContribution,
    secondaryTaxRate,
    taxableBenefits,
    voluntaryPensionContribution,
  ]);

  const consultancyResult = useMemo(() => {
    const safeFee = sanitizeAmount(grossPay);
    const safeExpenses = sanitizeAmount(businessExpenses);

    const whtRate = isResidentConsultant ? RESIDENT_WHT_RATE : NON_RESIDENT_WHT_RATE;
    const whtApplies = isResidentConsultant ? safeFee >= RESIDENT_WHT_THRESHOLD : safeFee > 0;
    const withholdingTax = whtApplies ? safeFee * whtRate : 0;
    const vatAmount = isVatRegistered ? safeFee * VAT_RATE : 0;
    const totalInvoice = safeFee + vatAmount;

    // Cash received from client (excl. VAT that must be remitted to KRA)
    const netFeeAfterWht = safeFee - withholdingTax;
    const clientBankTransfer = totalInvoice - withholdingTax;

    // Self-employed SHIF (optional 2.75%, min KSh 300)
    const selfShif = includeConsultantShif && safeFee > 0 ? Math.max(SHIF_MINIMUM, safeFee * SHIF_RATE) : 0;

    // Estimated true monthly individual income tax (for resident consultants filing annual returns)
    const estimatedTaxableProfit = Math.max(0, safeFee - safeExpenses - selfShif);
    const estimatedAnnualizedMonthlyTax = isResidentConsultant
      ? Math.max(0, calculatePayeBeforeRelief(estimatedTaxableProfit) - (safeFee > 0 ? PERSONAL_RELIEF : 0))
      : withholdingTax;
    const taxBalanceToSetAside = isResidentConsultant
      ? Math.max(0, estimatedAnnualizedMonthlyTax - withholdingTax)
      : 0;
    const whtCreditSurplus = isResidentConsultant
      ? Math.max(0, withholdingTax - estimatedAnnualizedMonthlyTax)
      : 0;

    const netAfterProvision = isResidentConsultant
      ? safeFee - safeExpenses - selfShif - Math.max(withholdingTax, estimatedAnnualizedMonthlyTax)
      : netFeeAfterWht - safeExpenses;

    const netShare = safeFee > 0 ? Math.max(0, Math.min(100, (netFeeAfterWht / safeFee) * 100)) : 0;
    const whtShare = safeFee > 0 ? Math.max(0, Math.min(100 - netShare, (withholdingTax / safeFee) * 100)) : 0;

    return {
      safeFee,
      safeExpenses,
      whtRate,
      whtApplies,
      withholdingTax,
      vatAmount,
      totalInvoice,
      netFeeAfterWht,
      clientBankTransfer,
      selfShif,
      estimatedTaxableProfit,
      estimatedAnnualizedMonthlyTax,
      taxBalanceToSetAside,
      whtCreditSurplus,
      netAfterProvision,
      netShare,
      whtShare,
    };
  }, [businessExpenses, grossPay, includeConsultantShif, isResidentConsultant, isVatRegistered]);

  return (
    <section className="px-4 py-5 pb-24 sm:px-6 sm:py-8 sm:pb-24 lg:px-8 lg:pb-8">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="panel p-3.5 sm:p-4">
          <div className="flex flex-col-reverse gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-700 sm:text-xs">
                Employment / Engagement Type
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">{activeMode.shortNote}</p>
            </div>

            <div
              role="tablist"
              aria-label="Select employment or engagement type"
              className="grid shrink-0 grid-cols-2 gap-1.5 rounded-xl border border-slate-200/90 bg-slate-50 p-1 sm:inline-flex"
            >
              {ENGAGEMENT_MODES.map((mode) => {
                const active = engagementType === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setEngagementType(mode.id)}
                    className={`min-h-10 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:min-h-9 sm:px-3.5 sm:text-sm ${
                      active
                        ? "bg-slate-950 text-white shadow-xs"
                        : "text-slate-600 hover:bg-white hover:text-slate-950"
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {engagementType === "consultancy" ? (
          <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[0.88fr_1.12fr]">
            <div className="panel p-4 sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-base font-bold tracking-tight text-slate-950">Consultancy invoice details</h2>
                <div
                  className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap"
                  role="group"
                  aria-label="Quick fee presets"
                >
                  {SALARY_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => setGrossPay(preset.value)}
                      className={`min-h-9 rounded-lg px-2 py-1.5 font-mono text-xs font-semibold transition-colors sm:min-h-8 sm:px-2.5 sm:py-1 ${
                        grossPay === preset.value
                          ? "bg-slate-950 text-white"
                          : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-950"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-3.5">
                <NumberField label="Gross monthly consultancy fee (excl. VAT)" value={grossPay} onChange={setGrossPay} />
                <NumberField
                  label="Allowable monthly business expenses (for tax provision estimate)"
                  value={businessExpenses}
                  onChange={setBusinessExpenses}
                />

                <div className="grid gap-2 pt-1 sm:grid-cols-2">
                  <Toggle
                    label={isResidentConsultant ? "Kenya resident (5% WHT)" : "Non-resident (20% WHT)"}
                    checked={isResidentConsultant}
                    onChange={setIsResidentConsultant}
                  />
                  <Toggle label="VAT registered (add 16% VAT)" checked={isVatRegistered} onChange={setIsVatRegistered} />
                  {isResidentConsultant && (
                    <Toggle
                      label="Include self-paid SHIF (2.75%)"
                      checked={includeConsultantShif}
                      onChange={setIncludeConsultantShif}
                    />
                  )}
                </div>
              </div>
            </div>

            <div id="paye-results" className="scroll-mt-20 space-y-4 lg:sticky lg:top-20">
              <div className="panel p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold tracking-tight text-slate-950">Consultancy payout &amp; tax</h2>
                  <span className="rounded-full border border-cyan-200/80 bg-cyan-50 px-3 py-1 font-mono text-xs font-semibold text-cyan-900 tabular-nums">
                    WHT: {(consultancyResult.whtRate * 100).toFixed(0)}%{" "}
                    {isResidentConsultant ? "(advance)" : "(final)"}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
                  <Metric
                    label={isVatRegistered ? "Net fee after WHT (excl. VAT)" : "Net payout from client"}
                    value={currencyFormatter.format(consultancyResult.netFeeAfterWht)}
                    emphasis
                    fullWidthOnMobile
                  />
                  <Metric
                    label={`Withholding tax (${(consultancyResult.whtRate * 100).toFixed(0)}%)`}
                    value={currencyFormatter.format(consultancyResult.withholdingTax)}
                  />
                  {isResidentConsultant ? (
                    <>
                      <Metric
                        label="Est. monthly income tax"
                        value={currencyFormatter.format(consultancyResult.estimatedAnnualizedMonthlyTax)}
                      />
                      <Metric
                        label={
                          consultancyResult.whtCreditSurplus > 0
                            ? "Est. WHT credit surplus"
                            : "Extra tax to set aside"
                        }
                        value={currencyFormatter.format(
                          consultancyResult.whtCreditSurplus > 0
                            ? consultancyResult.whtCreditSurplus
                            : consultancyResult.taxBalanceToSetAside,
                        )}
                        fullWidthOnMobile
                      />
                    </>
                  ) : (
                    <>
                      <Metric
                        label="Total invoice amount"
                        value={currencyFormatter.format(consultancyResult.totalInvoice)}
                      />
                      <Metric
                        label="Client bank transfer"
                        value={currencyFormatter.format(consultancyResult.clientBankTransfer)}
                        fullWidthOnMobile
                      />
                    </>
                  )}
                </div>

                {consultancyResult.safeFee > 0 && (
                  <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                      <span>Client payout split (excl. VAT)</span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {consultancyResult.netShare.toFixed(1)}% paid to you
                      </span>
                    </div>
                    <div
                      className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
                      role="img"
                      aria-label={`Net payout ${consultancyResult.netShare.toFixed(1)}%, withholding tax ${consultancyResult.whtShare.toFixed(1)}%`}
                    >
                      <div
                        className="bg-slate-950 transition-all duration-300"
                        style={{ width: `${consultancyResult.netShare}%` }}
                      />
                      <div
                        className="bg-cyan-600 transition-all duration-300"
                        style={{ width: `${consultancyResult.whtShare}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="panel p-5 sm:p-6">
                <h2 className="text-base font-bold tracking-tight text-slate-950">Consultancy breakdown</h2>
                <div className="mt-3 divide-y divide-slate-200/80">
                  <Row label="Gross consultancy fee" value={consultancyResult.safeFee} />
                  {isVatRegistered && <Row label="VAT charged on invoice (16%)" value={consultancyResult.vatAmount} />}
                  {isVatRegistered && <Row label="Total invoice billed to client" value={consultancyResult.totalInvoice} />}
                  <Row
                    label={
                      isResidentConsultant
                        ? "Resident Withholding Tax (5%, if ≥ KSh 24,000)"
                        : "Non-resident Withholding Tax (20% final)"
                    }
                    value={consultancyResult.withholdingTax}
                  />
                  <Row label="Client bank transfer (invoice − WHT)" value={consultancyResult.clientBankTransfer} />
                  {consultancyResult.safeExpenses > 0 && (
                    <Row label="Allowable business expenses" value={consultancyResult.safeExpenses} />
                  )}
                  {consultancyResult.selfShif > 0 && (
                    <Row label="Self-paid SHIF (2.75%, min KSh 300)" value={consultancyResult.selfShif} />
                  )}
                  {isResidentConsultant && (
                    <>
                      <Row label="Estimated taxable profit" value={consultancyResult.estimatedTaxableProfit} />
                      <Row
                        label="Estimated net after expenses & full tax provision"
                        value={consultancyResult.netAfterProvision}
                      />
                    </>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200/90 bg-amber-50/80 p-4 text-sm leading-6 text-amber-950">
                For resident consultants, 5% Withholding Tax applies when aggregate monthly fees reach KSh 24,000 and
                is an <strong>advance (non-final) tax</strong>—claim your KRA withholding certificates when filing
                annual income tax returns. For non-residents, 20% WHT is generally final unless modified by a Double
                Taxation Agreement.
              </div>
            </div>
          </div>
        ) : (
          <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[0.88fr_1.12fr]">
            <div className="panel p-4 sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-base font-bold tracking-tight text-slate-950">
                  {engagementType === "contract"
                    ? "Monthly contract pay details"
                    : engagementType === "part-time"
                      ? "Monthly part-time pay details"
                      : "Monthly pay details"}
                </h2>
                <div
                  className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap"
                  role="group"
                  aria-label="Quick gross salary presets"
                >
                  {SALARY_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => setGrossPay(preset.value)}
                      className={`min-h-9 rounded-lg px-2 py-1.5 font-mono text-xs font-semibold transition-colors sm:min-h-8 sm:px-2.5 sm:py-1 ${
                        grossPay === preset.value
                          ? "bg-slate-950 text-white"
                          : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-950"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {engagementType === "part-time" && (
                <div className="mt-4 space-y-3 rounded-xl border border-cyan-200/80 bg-cyan-50/50 p-3.5">
                  <Toggle
                    label="Secondary employer (already claim relief at main job)"
                    checked={isSecondaryEmployment}
                    onChange={setIsSecondaryEmployment}
                  />
                  {isSecondaryEmployment && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-xs font-semibold text-slate-700">Secondary PAYE rate</span>
                      <div className="inline-flex gap-1 rounded-lg border border-slate-200 bg-white p-0.5">
                        {([0.3, 0.35] as const).map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => setSecondaryTaxRate(rate)}
                            className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                              secondaryTaxRate === rate
                                ? "bg-slate-950 text-white"
                                : "text-slate-600 hover:text-slate-950"
                            }`}
                          >
                            {Math.round(rate * 100)}%
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-4 space-y-4">
                <NumberField
                  label={engagementType === "part-time" ? "Gross monthly part-time pay" : "Gross monthly pay"}
                  value={grossPay}
                  onChange={setGrossPay}
                />

                <div className="grid gap-2 sm:grid-cols-2">
                  <Toggle label="NSSF Year 4 (Tier I & II)" checked={includeNssf} onChange={setIncludeNssf} />
                  <Toggle label="SHIF (2.75%, min KSh 300)" checked={includeShif} onChange={setIncludeShif} />
                  <Toggle label="Housing Levy (1.5%)" checked={includeHousingLevy} onChange={setIncludeHousingLevy} />
                  {!payrollResult.isSecondary && (
                    <Toggle
                      label="Disability exemption (KSh 150k)"
                      checked={hasDisabilityExemption}
                      onChange={setHasDisabilityExemption}
                    />
                  )}
                </div>

                <div className="rounded-xl border border-slate-200/90 bg-slate-50/50">
                  <button
                    type="button"
                    aria-expanded={showOptionalDeductions}
                    onClick={() => setShowOptionalDeductions((prev) => !prev)}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 transition-colors hover:text-slate-950"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span>Optional reliefs, benefits &amp; deductions</span>
                      {activeOptionalCount > 0 && (
                        <span className="rounded-full bg-cyan-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-cyan-900">
                          {activeOptionalCount} active
                        </span>
                      )}
                    </span>
                    <ChevronDown
                      size={16}
                      aria-hidden
                      className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                        showOptionalDeductions ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {showOptionalDeductions && (
                    <div className="space-y-3 border-t border-slate-200/80 p-3.5">
                      <NumberField
                        label="Taxable non-cash benefits"
                        value={taxableBenefits}
                        onChange={setTaxableBenefits}
                      />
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
                      {!payrollResult.isSecondary && (
                        <NumberField
                          label="Qualifying insurance premium (15% relief, max KSh 5,000)"
                          value={insurancePremium}
                          onChange={setInsurancePremium}
                        />
                      )}
                      <NumberField
                        label="Other post-tax payroll deductions (SACCO, loans)"
                        value={otherDeductions}
                        onChange={setOtherDeductions}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div id="paye-results" className="scroll-mt-20 space-y-4 lg:sticky lg:top-20">
              <div className="panel p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold tracking-tight text-slate-950">Estimated monthly result</h2>
                  <span className="rounded-full border border-cyan-200/80 bg-cyan-50 px-3 py-1 font-mono text-xs font-semibold text-cyan-900 tabular-nums">
                    {payrollResult.isSecondary
                      ? `Secondary rate: ${Math.round(secondaryTaxRate * 100)}%`
                      : `Effective PAYE: ${payrollResult.effectiveTaxRate.toFixed(1)}%`}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
                  <Metric
                    label="Net take-home pay"
                    value={currencyFormatter.format(payrollResult.netPay)}
                    emphasis
                    fullWidthOnMobile
                  />
                  <Metric label="PAYE payable" value={currencyFormatter.format(payrollResult.paye)} />
                  <Metric label="Total deductions" value={currencyFormatter.format(payrollResult.totalDeductions)} />
                  <Metric
                    label="Taxable pay"
                    value={currencyFormatter.format(payrollResult.taxablePay)}
                    fullWidthOnMobile
                  />
                </div>

                {payrollResult.pensionablePay > 0 && (
                  <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                      <span>Gross salary split</span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {payrollResult.netShare.toFixed(1)}% take-home
                      </span>
                    </div>
                    <div
                      className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
                      role="img"
                      aria-label={`Net pay ${payrollResult.netShare.toFixed(1)}%, PAYE ${payrollResult.payeShare.toFixed(1)}%, other deductions ${payrollResult.otherShare.toFixed(1)}%`}
                    >
                      <div
                        className="bg-slate-950 transition-all duration-300"
                        style={{ width: `${payrollResult.netShare}%` }}
                      />
                      <div
                        className="bg-cyan-600 transition-all duration-300"
                        style={{ width: `${payrollResult.payeShare}%` }}
                      />
                      <div
                        className="bg-amber-500 transition-all duration-300"
                        style={{ width: `${payrollResult.otherShare}%` }}
                      />
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-4 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-950" aria-hidden />
                        Net pay ({payrollResult.netShare.toFixed(1)}%)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-cyan-600" aria-hidden />
                        PAYE ({payrollResult.payeShare.toFixed(1)}%)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden />
                        Statutory &amp; other ({payrollResult.otherShare.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="panel p-5 sm:p-6">
                <h2 className="text-base font-bold tracking-tight text-slate-950">Detailed breakdown</h2>
                <div className="mt-3 divide-y divide-slate-200/80">
                  <Row label="NSSF Tier I employee (6% up to KSh 9,000)" value={payrollResult.nssf.tierOne} />
                  <Row label="NSSF Tier II employee (6% of KSh 9,001 – 108,000)" value={payrollResult.nssf.tierTwo} />
                  <Row label="Total employee NSSF" value={payrollResult.nssf.employeeTotal} />
                  <Row label="SHIF deduction (2.75%, min KSh 300)" value={payrollResult.shif} />
                  <Row label="Affordable Housing Levy (1.5%)" value={payrollResult.housingLevy} />
                  <Row label="Allowable pension deduction (max KSh 30,000)" value={payrollResult.pensionDeduction} />
                  {payrollResult.mortgageDeduction > 0 && (
                    <Row
                      label="Allowable mortgage interest deduction (max KSh 30,000)"
                      value={payrollResult.mortgageDeduction}
                    />
                  )}
                  {payrollResult.prmfDeduction > 0 && (
                    <Row label="Allowable PRMF deduction (max KSh 15,000)" value={payrollResult.prmfDeduction} />
                  )}
                  {payrollResult.disabilityExemption > 0 && (
                    <Row
                      label="Disability tax exemption (first KSh 150,000)"
                      value={payrollResult.disabilityExemption}
                    />
                  )}
                  <Row label="Total allowable pre-tax deductions" value={payrollResult.totalAllowableDeductions} />
                  <Row label="Tax before relief" value={payrollResult.grossTax} />
                  <Row label="Personal relief" value={payrollResult.personalRelief} />
                  <Row label="Insurance relief (15%, max KSh 5,000)" value={payrollResult.insuranceRelief} />
                  <Row label="Total tax relief" value={payrollResult.totalRelief} />
                  <Row label="Total payroll deductions (incl. PAYE)" value={payrollResult.totalDeductions} />
                  <Row label="Employer NSSF match (6%)" value={payrollResult.nssf.employerTotal} />
                  <Row label="Employer Housing Levy match (1.5%)" value={payrollResult.employerHousingLevy} />
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200/90 bg-amber-50/80 p-4 text-sm leading-6 text-amber-950">
                {payrollResult.isSecondary
                  ? "Secondary employment income is taxed without duplicate personal relief (typically at 30% or 35% depending on your total income bracket). Combine all P9 forms when filing your annual KRA iTax return."
                  : "Calculated using Kenya KRA PAYE bands, the Tax Laws (Amendment) Act, 2024 (SHIF, Housing Levy, PRMF, and updated KSh 30,000 pension & mortgage caps as allowable pre-tax deductions), and NSSF Act 2013 Year 4 limits (effective February 2026: Tier I up to KSh 9,000; Tier II up to KSh 108,000). Confirm payroll treatment with KRA, NSSF, or a qualified payroll professional before filing."}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile sticky live summary bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {engagementType === "consultancy" ? "Net payout" : "Net take-home"}
            </p>
            <p className="truncate font-mono text-lg font-bold text-slate-950 tabular-nums">
              {currencyFormatter.format(
                engagementType === "consultancy" ? consultancyResult.netFeeAfterWht : payrollResult.netPay,
              )}
            </p>
          </div>

          <div className="hidden text-right xs:block sm:block">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {engagementType === "consultancy" ? "Withholding tax" : "PAYE payable"}
            </p>
            <p className="font-mono text-sm font-semibold text-cyan-800 tabular-nums">
              {currencyFormatter.format(
                engagementType === "consultancy" ? consultancyResult.withholdingTax : payrollResult.paye,
              )}
            </p>
          </div>

          <a
            href="#paye-results"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white active:bg-slate-800"
          >
            <span>Breakdown</span>
            <ArrowDown size={14} aria-hidden />
          </a>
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
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState(String(value));

  const displayValue = isFocused ? draft : String(value);

  return (
    <label className="block">
      <span className="text-xs font-semibold text-slate-700">{label}</span>
      <div className="mt-1.5 flex overflow-hidden rounded-xl border border-slate-300 bg-slate-50/40 transition-colors focus-within:border-cyan-700 focus-within:bg-white focus-within:ring-2 focus-within:ring-cyan-600/20">
        <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 font-mono text-xs font-semibold text-slate-500">
          KSh
        </span>
        <input
          type="number"
          inputMode="decimal"
          min={0}
          placeholder="0"
          value={displayValue}
          onFocus={() => {
            setIsFocused(true);
            setDraft(value === 0 ? "" : String(value));
          }}
          onBlur={() => {
            setIsFocused(false);
          }}
          onChange={(event) => {
            const raw = event.target.value;
            setDraft(raw);
            onChange(raw.trim() === "" ? 0 : sanitizeAmount(Number(raw)));
          }}
          className="min-h-11 min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-base text-slate-950 tabular-nums placeholder:text-slate-400 focus:ring-0 focus:ring-offset-0 sm:min-h-10 sm:text-sm"
        />
      </div>
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex min-h-11 items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
        checked
          ? "border-cyan-200 bg-cyan-50/60 text-slate-900"
          : "border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300"
      }`}
    >
      <span>{label}</span>
      <span
        aria-hidden
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-slate-950" : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
            checked ? "translate-x-4.5" : "translate-x-1"
          }`}
        />
      </span>
    </button>
  );
}

function Metric({
  label,
  value,
  emphasis = false,
  fullWidthOnMobile = false,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
  fullWidthOnMobile?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-3.5 sm:p-4 ${fullWidthOnMobile ? "col-span-2 sm:col-span-1" : ""} ${
        emphasis
          ? "border-slate-900 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 text-white shadow-sm"
          : "border-slate-200/80 bg-slate-50/80 text-slate-950"
      }`}
    >
      <p
        className={`text-[11px] font-medium uppercase tracking-wider sm:text-xs ${
          emphasis ? "text-cyan-200/90" : "text-slate-500"
        }`}
      >
        {label}
      </p>
      <p className="mt-1 font-mono text-lg font-bold tracking-tight tabular-nums sm:mt-1.5 sm:text-xl">{value}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-xs sm:gap-4 sm:text-sm">
      <span className="text-slate-600">{label}</span>
      <span className="shrink-0 font-mono font-semibold text-slate-950 tabular-nums">
        {currencyFormatter.format(value)}
      </span>
    </div>
  );
}
