"use client";

import { ArrowDown, ChevronDown, Download } from "lucide-react";
import { useMemo, useState } from "react";

type InterestMethod = "reducing" | "flat";

type ScheduleRow = {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
};

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0,
});

const LOAN_PRESETS = [
  { label: "100k", value: 100000 },
  { label: "500k", value: 500000 },
  { label: "1M", value: 1000000 },
  { label: "3M", value: 3000000 },
  { label: "5M", value: 5000000 },
];

const YEAR_PRESETS = [1, 3, 5, 10, 15];

function sanitizeAmount(value: number) {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

export default function LoanCalculator() {
  const [method, setMethod] = useState<InterestMethod>("reducing");
  const [loanAmount, setLoanAmount] = useState(1000000);
  const [annualRate, setAnnualRate] = useState(14);
  const [years, setYears] = useState(5);
  const [extraMonthly, setExtraMonthly] = useState(0);
  const [showSchedule, setShowSchedule] = useState(false);

  const result = useMemo(() => {
    const safePrincipal = sanitizeAmount(loanAmount);
    const safeRate = sanitizeAmount(annualRate);
    const safeYears = Math.min(40, Math.max(0.25, sanitizeAmount(years) || 1));
    const safeExtra = sanitizeAmount(extraMonthly);
    const totalMonths = Math.max(1, Math.round(safeYears * 12));
    const monthlyRate = safeRate / 100 / 12;

    if (method === "flat") {
      const totalInterest = safePrincipal * (safeRate / 100) * safeYears;
      const totalRepayment = safePrincipal + totalInterest;
      const monthlyPayment = totalRepayment / totalMonths;
      const monthlyPrincipal = safePrincipal / totalMonths;
      const monthlyInterest = totalInterest / totalMonths;

      const schedule: ScheduleRow[] = [];
      let remaining = safePrincipal;
      for (let month = 1; month <= totalMonths; month += 1) {
        remaining = Math.max(0, remaining - monthlyPrincipal);
        schedule.push({
          month,
          payment: monthlyPayment,
          principal: monthlyPrincipal,
          interest: monthlyInterest,
          balance: remaining,
        });
      }

      // Approximate effective APR for flat-rate loan (roughly 1.8x–1.95x flat rate)
      const approxEffectiveApr = safePrincipal > 0 ? safeRate * ((2 * totalMonths) / (totalMonths + 1)) : 0;
      const principalShare = totalRepayment > 0 ? (safePrincipal / totalRepayment) * 100 : 100;

      return {
        monthlyPayment,
        totalInterest,
        totalRepayment,
        actualMonths: totalMonths,
        monthsSaved: 0,
        interestSaved: 0,
        approxEffectiveApr,
        principalShare,
        interestShare: Math.max(0, 100 - principalShare),
        schedule,
      };
    }

    // Reducing balance calculation
    const baseMonthlyPayment =
      monthlyRate === 0
        ? safePrincipal / totalMonths
        : (safePrincipal * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths))) /
          (Math.pow(1 + monthlyRate, totalMonths) - 1);

    const baseTotalInterest = Math.max(0, baseMonthlyPayment * totalMonths - safePrincipal);

    const schedule: ScheduleRow[] = [];
    let balance = safePrincipal;
    let totalInterest = 0;
    let month = 0;

    while (balance > 0.5 && month < totalMonths + 120) {
      month += 1;
      const interest = balance * monthlyRate;
      const plannedPayment = baseMonthlyPayment + safeExtra;
      const principalPaid = Math.min(balance, Math.max(0, plannedPayment - interest));
      const actualPayment = principalPaid + interest;

      balance = Math.max(0, balance - principalPaid);
      totalInterest += interest;

      schedule.push({
        month,
        payment: actualPayment,
        principal: principalPaid,
        interest,
        balance,
      });

      if (principalPaid <= 0) break;
    }

    const totalRepayment = safePrincipal + totalInterest;
    const monthsSaved = Math.max(0, totalMonths - schedule.length);
    const interestSaved = Math.max(0, baseTotalInterest - totalInterest);
    const principalShare = totalRepayment > 0 ? (safePrincipal / totalRepayment) * 100 : 100;

    return {
      monthlyPayment: baseMonthlyPayment + safeExtra,
      totalInterest,
      totalRepayment,
      actualMonths: schedule.length,
      monthsSaved,
      interestSaved,
      approxEffectiveApr: safeRate,
      principalShare,
      interestShare: Math.max(0, 100 - principalShare),
      schedule,
    };
  }, [annualRate, extraMonthly, loanAmount, method, years]);

  function handleExportCsv() {
    const headers = ["Month", "Payment (KES)", "Principal (KES)", "Interest (KES)", "Remaining Balance (KES)"];
    const rows = result.schedule.map((row) => [
      row.month,
      Math.round(row.payment),
      Math.round(row.principal),
      Math.round(row.interest),
      Math.round(row.balance),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `loan-amortization-${method}-${years}y.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="px-4 py-5 pb-24 sm:px-6 sm:py-8 sm:pb-24 lg:px-8 lg:pb-8">
      <div className="mx-auto max-w-7xl space-y-4">
        {/* Method Switcher */}
        <div className="panel p-3.5 sm:p-4">
          <div className="flex flex-col-reverse gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-700 sm:text-xs">
                Interest Calculation Method
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600 sm:text-sm">
                {method === "reducing"
                  ? "Reducing balance: interest is charged only on your remaining loan balance (standard for Kenya banks, mortgages, and most SACCOs)."
                  : "Flat rate: interest is charged on the original principal for the entire term (common in asset finance and short-term loans)."}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Interest method"
              className="grid shrink-0 grid-cols-2 gap-1.5 rounded-xl border border-slate-200/90 bg-slate-50 p-1 sm:inline-flex"
            >
              <button
                type="button"
                role="tab"
                aria-selected={method === "reducing"}
                onClick={() => setMethod("reducing")}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:min-h-9 sm:text-sm ${
                  method === "reducing" ? "bg-slate-950 text-white shadow-xs" : "text-slate-600 hover:bg-white"
                }`}
              >
                Reducing balance
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={method === "flat"}
                onClick={() => setMethod("flat")}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:min-h-9 sm:text-sm ${
                  method === "flat" ? "bg-slate-950 text-white shadow-xs" : "text-slate-600 hover:bg-white"
                }`}
              >
                Flat rate
              </button>
            </div>
          </div>
        </div>

        <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[0.88fr_1.12fr]">
          {/* Inputs */}
          <div className="panel p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-bold tracking-tight text-slate-950">Loan details</h2>
              <div className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap" role="group" aria-label="Quick loan amounts">
                {LOAN_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setLoanAmount(preset.value)}
                    className={`min-h-9 rounded-lg px-2 py-1.5 font-mono text-xs font-semibold transition-colors sm:min-h-8 sm:px-2.5 sm:py-1 ${
                      loanAmount === preset.value
                        ? "bg-slate-950 text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-3.5">
              <NumberField label="Loan amount" value={loanAmount} onChange={setLoanAmount} prefix="KSh" />
              <div className="grid gap-3.5 sm:grid-cols-2">
                <NumberField
                  label="Annual interest rate"
                  value={annualRate}
                  onChange={setAnnualRate}
                  suffix="%"
                  step={0.1}
                />
                <NumberField label="Repayment term" value={years} onChange={setYears} suffix="yrs" step={0.5} />
              </div>

              <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Quick term presets">
                {YEAR_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setYears(preset)}
                    className={`min-h-8 rounded-lg px-2 py-1 font-mono text-xs font-semibold transition-colors ${
                      years === preset
                        ? "bg-slate-950 text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    {preset}y
                  </button>
                ))}
              </div>

              {method === "reducing" && (
                <NumberField
                  label="Optional extra monthly payment (pay off faster)"
                  value={extraMonthly}
                  onChange={setExtraMonthly}
                  prefix="KSh"
                />
              )}
            </div>
          </div>

          {/* Results */}
          <div id="loan-results" className="scroll-mt-20 space-y-4 lg:sticky lg:top-20">
            <div className="panel p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold tracking-tight text-slate-950">Repayment summary</h2>
                <div className="flex items-center gap-2">
                  {method === "flat" && (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-900">
                      ≈ {result.approxEffectiveApr.toFixed(1)}% effective APR
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-white hover:text-slate-950"
                  >
                    <Download size={13} aria-hidden />
                    CSV
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
                <Metric
                  label="Monthly payment"
                  value={currencyFormatter.format(result.monthlyPayment)}
                  sublabel={`Over ${result.actualMonths} months`}
                  emphasis
                  fullWidthOnMobile
                />
                <Metric label="Total interest" value={currencyFormatter.format(result.totalInterest)} />
                <Metric label="Total repayment" value={currencyFormatter.format(result.totalRepayment)} />
                <Metric
                  label="Principal borrowed"
                  value={currencyFormatter.format(loanAmount)}
                  fullWidthOnMobile
                />
              </div>

              {result.interestSaved > 0 && (
                <div className="mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs font-medium text-emerald-950">
                  Your extra payment saves{" "}
                  <strong className="font-mono font-bold">{currencyFormatter.format(result.interestSaved)}</strong> in
                  interest and cuts <strong className="font-semibold">{result.monthsSaved} month(s)</strong> off your
                  loan!
                </div>
              )}

              <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Principal vs. Interest split</span>
                  <span className="font-mono text-cyan-800 tabular-nums">{result.interestShare.toFixed(1)}% interest</span>
                </div>
                <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="bg-slate-950 transition-all duration-300" style={{ width: `${result.principalShare}%` }} />
                  <div className="bg-cyan-600 transition-all duration-300" style={{ width: `${result.interestShare}%` }} />
                </div>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-950" aria-hidden />
                    Principal ({result.principalShare.toFixed(1)}%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-cyan-600" aria-hidden />
                    Interest ({result.interestShare.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>

            {/* Collapsible Schedule */}
            <div className="panel overflow-hidden">
              <button
                type="button"
                aria-expanded={showSchedule}
                onClick={() => setShowSchedule((prev) => !prev)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold text-slate-950 transition-colors hover:bg-slate-50 sm:px-6"
              >
                <span>Monthly amortization schedule ({result.schedule.length} payments)</span>
                <ChevronDown
                  size={17}
                  aria-hidden
                  className={`shrink-0 text-slate-500 transition-transform duration-200 ${showSchedule ? "rotate-180" : ""}`}
                />
              </button>

              {showSchedule && (
                <div className="max-h-96 overflow-auto border-t border-slate-200/80 px-4 pb-4 sm:px-6">
                  <table className="w-full min-w-[480px] border-collapse text-left text-xs sm:text-sm">
                    <thead className="sticky top-0 bg-white">
                      <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                        <th className="py-2.5 pr-3 font-semibold">Mo</th>
                        <th className="py-2.5 pr-3 text-right font-semibold">Payment</th>
                        <th className="py-2.5 pr-3 text-right font-semibold">Principal</th>
                        <th className="py-2.5 pr-3 text-right font-semibold">Interest</th>
                        <th className="py-2.5 text-right font-semibold">Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 font-mono tabular-nums">
                      {result.schedule.map((row) => (
                        <tr key={row.month} className="hover:bg-slate-50/80">
                          <td className="py-2 pr-3 font-semibold text-slate-950">{row.month}</td>
                          <td className="py-2 pr-3 text-right text-slate-700">{currencyFormatter.format(row.payment)}</td>
                          <td className="py-2 pr-3 text-right text-slate-700">{currencyFormatter.format(row.principal)}</td>
                          <td className="py-2 pr-3 text-right text-cyan-800">{currencyFormatter.format(row.interest)}</td>
                          <td className="py-2 text-right font-semibold text-slate-950">
                            {currencyFormatter.format(row.balance)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky summary bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Monthly payment</p>
            <p className="truncate font-mono text-lg font-bold text-slate-950 tabular-nums">
              {currencyFormatter.format(result.monthlyPayment)}
            </p>
          </div>
          <a
            href="#loan-results"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white"
          >
            <span>Summary</span>
            <ArrowDown size={14} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}

function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const displayValue = isFocused ? draft : String(value);

  return (
    <label className="block">
      <span className="text-xs font-semibold text-slate-700">{label}</span>
      <div className="mt-1.5 flex overflow-hidden rounded-xl border border-slate-300 bg-slate-50/40 transition-colors focus-within:border-cyan-700 focus-within:bg-white focus-within:ring-2 focus-within:ring-cyan-600/20">
        {prefix && (
          <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 font-mono text-xs font-semibold text-slate-500">
            {prefix}
          </span>
        )}
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step={step}
          placeholder="0"
          value={displayValue}
          onFocus={() => {
            setIsFocused(true);
            setDraft(value === 0 ? "" : String(value));
          }}
          onBlur={() => setIsFocused(false)}
          onChange={(event) => {
            const raw = event.target.value;
            setDraft(raw);
            onChange(raw.trim() === "" ? 0 : sanitizeAmount(Number(raw)));
          }}
          className="min-h-11 min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-base text-slate-950 tabular-nums placeholder:text-slate-400 focus:ring-0 focus:ring-offset-0 sm:min-h-10 sm:text-sm"
        />
        {suffix && (
          <span className="flex items-center border-l border-slate-200 bg-slate-50 px-3 font-mono text-xs font-semibold text-slate-500">
            {suffix}
          </span>
        )}
      </div>
    </label>
  );
}

function Metric({
  label,
  value,
  sublabel,
  emphasis = false,
  fullWidthOnMobile = false,
}: {
  label: string;
  value: string;
  sublabel?: string;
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
      <p className={`text-[11px] font-medium uppercase tracking-wider sm:text-xs ${emphasis ? "text-cyan-200/90" : "text-slate-500"}`}>
        {label}
      </p>
      <p className="mt-1 font-mono text-lg font-bold tracking-tight tabular-nums sm:mt-1.5 sm:text-xl">{value}</p>
      {sublabel && <p className={`mt-1 text-[11px] ${emphasis ? "text-slate-300" : "text-slate-500"}`}>{sublabel}</p>}
    </div>
  );
}
