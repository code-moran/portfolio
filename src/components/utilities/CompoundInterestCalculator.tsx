"use client";

import { ArrowDown } from "lucide-react";
import { useMemo, useState } from "react";

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0,
});

const YEAR_PRESETS = [5, 10, 15, 20, 30];

function sanitizeAmount(value: number) {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

export default function CompoundInterestCalculator() {
  const [principal, setPrincipal] = useState(100000);
  const [monthlyContribution, setMonthlyContribution] = useState(10000);
  const [annualRate, setAnnualRate] = useState(12);
  const [years, setYears] = useState(10);
  const [compoundFrequency, setCompoundFrequency] = useState(12);
  const [adjustForInflation, setAdjustForInflation] = useState(true);
  const [inflationRate, setInflationRate] = useState(5.5);

  const result = useMemo(() => {
    const safePrincipal = sanitizeAmount(principal);
    const safeMonthly = sanitizeAmount(monthlyContribution);
    const safeRate = sanitizeAmount(annualRate);
    const safeYears = sanitizeAmount(years);
    const safeInflation = sanitizeAmount(inflationRate);

    const periods = Math.max(0, Math.round(safeYears * compoundFrequency));
    const periodicRate = safeRate / 100 / compoundFrequency;
    const contributionPerPeriod = safeMonthly * (12 / compoundFrequency);
    let balance = safePrincipal;

    for (let period = 0; period < periods; period += 1) {
      balance = balance * (1 + periodicRate) + contributionPerPeriod;
    }

    const recurringTotal = contributionPerPeriod * periods;
    const totalContributions = safePrincipal + recurringTotal;
    const interestEarned = Math.max(0, balance - totalContributions);
    const multiplier = totalContributions > 0 ? balance / totalContributions : 0;

    // Inflation adjustment: discount nominal future value to today's purchasing power
    const inflationFactor = Math.pow(1 + safeInflation / 100, safeYears);
    const realBalance = adjustForInflation && inflationFactor > 0 ? balance / inflationFactor : balance;
    const inflationLoss = adjustForInflation ? Math.max(0, balance - realBalance) : 0;
    const realAnnualRate = ((1 + safeRate / 100) / (1 + safeInflation / 100) - 1) * 100;

    const principalShare = balance > 0 ? (safePrincipal / balance) * 100 : 0;
    const recurringShare = balance > 0 ? (recurringTotal / balance) * 100 : 0;
    const interestShare = Math.max(0, 100 - principalShare - recurringShare);

    return {
      balance,
      realBalance,
      inflationLoss,
      realAnnualRate,
      safeInflation,
      totalContributions,
      interestEarned,
      multiplier,
      principalShare,
      recurringShare,
      interestShare,
    };
  }, [adjustForInflation, annualRate, compoundFrequency, inflationRate, monthlyContribution, principal, years]);

  return (
    <section className="px-4 py-5 pb-24 sm:px-6 sm:py-8 sm:pb-24 lg:px-8 lg:pb-8">
      <div className="mx-auto grid max-w-7xl items-start gap-4 sm:gap-5 lg:grid-cols-[0.88fr_1.12fr]">
        <div className="panel p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-bold tracking-tight text-slate-950">Investment inputs</h2>
            <div
              className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap"
              role="group"
              aria-label="Quick investment horizon presets"
            >
              {YEAR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setYears(preset)}
                  className={`min-h-9 rounded-lg px-2 py-1.5 font-mono text-xs font-semibold transition-colors sm:min-h-8 sm:px-2.5 sm:py-1 ${
                    years === preset
                      ? "bg-slate-950 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-950"
                  }`}
                >
                  {preset}y
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-3.5">
            <NumberField label="Initial amount" value={principal} onChange={setPrincipal} prefix="KSh" />
            <NumberField
              label="Monthly contribution"
              value={monthlyContribution}
              onChange={setMonthlyContribution}
              prefix="KSh"
            />
            <NumberField
              label="Annual interest rate"
              value={annualRate}
              onChange={setAnnualRate}
              suffix="%"
              step={0.1}
            />
            <NumberField label="Investment period" value={years} onChange={setYears} suffix="years" step={0.5} />
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Compounding frequency</span>
              <select
                value={compoundFrequency}
                onChange={(event) => setCompoundFrequency(Number(event.target.value))}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-slate-50/40 px-3 py-2 text-base font-medium text-slate-950 transition-colors focus:border-cyan-700 focus:bg-white sm:min-h-10 sm:text-sm"
              >
                <option value={1}>Annually</option>
                <option value={4}>Quarterly</option>
                <option value={12}>Monthly</option>
                <option value={365}>Daily</option>
              </select>
            </label>

            <div className="space-y-3 rounded-xl border border-slate-200/90 bg-slate-50/60 p-3.5">
              <Toggle
                label="Adjust for annual inflation"
                checked={adjustForInflation}
                onChange={setAdjustForInflation}
              />
              {adjustForInflation && (
                <NumberField
                  label="Expected annual inflation rate"
                  value={inflationRate}
                  onChange={setInflationRate}
                  suffix="%"
                  step={0.1}
                />
              )}
            </div>
          </div>
        </div>

        <div id="compound-results" className="panel scroll-mt-20 flex flex-col justify-between p-4 sm:p-6 lg:sticky lg:top-20">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold tracking-tight text-slate-950">Projected growth</h2>
              <div className="flex flex-wrap gap-1.5">
                {adjustForInflation && (
                  <span className="rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 font-mono text-xs font-semibold text-emerald-900 tabular-nums">
                    Real return: {result.realAnnualRate.toFixed(2)}%/yr
                  </span>
                )}
                {result.multiplier > 0 && (
                  <span className="rounded-full border border-cyan-200/80 bg-cyan-50 px-3 py-1 font-mono text-xs font-semibold text-cyan-900 tabular-nums">
                    {result.multiplier.toFixed(2)}× invested
                  </span>
                )}
              </div>
            </div>

            <div className={`mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 ${adjustForInflation ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
              <Metric
                label={adjustForInflation ? "Future value (nominal)" : "Future value"}
                value={currencyFormatter.format(result.balance)}
                emphasis
                fullWidthOnMobile
              />
              {adjustForInflation && (
                <Metric
                  label="Today's purchasing power"
                  value={currencyFormatter.format(result.realBalance)}
                  sublabel={`Adjusted for ${result.safeInflation}% inflation`}
                  highlight
                  fullWidthOnMobile
                />
              )}
              <Metric label="Total invested" value={currencyFormatter.format(result.totalContributions)} />
              <Metric label="Interest earned" value={currencyFormatter.format(result.interestEarned)} />
            </div>

            {adjustForInflation && result.balance > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
                <span className="font-medium">Purchasing power eroded by inflation over {years} years</span>
                <span className="font-mono font-bold tabular-nums">
                  −{currencyFormatter.format(result.inflationLoss)}
                </span>
              </div>
            )}

            {result.balance > 0 && (
              <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Final balance composition</span>
                  <span className="font-mono text-cyan-800 tabular-nums">
                    {result.interestShare.toFixed(1)}% compound growth
                  </span>
                </div>
                <div
                  className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
                  role="img"
                  aria-label={`Initial amount ${result.principalShare.toFixed(1)}%, recurring contributions ${result.recurringShare.toFixed(1)}%, compound interest ${result.interestShare.toFixed(1)}%`}
                >
                  <div
                    className="bg-slate-950 transition-all duration-300"
                    style={{ width: `${result.principalShare}%` }}
                  />
                  <div
                    className="bg-slate-500 transition-all duration-300"
                    style={{ width: `${result.recurringShare}%` }}
                  />
                  <div
                    className="bg-cyan-600 transition-all duration-300"
                    style={{ width: `${result.interestShare}%` }}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-950" aria-hidden />
                    Initial ({result.principalShare.toFixed(1)}%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-500" aria-hidden />
                    Contributions ({result.recurringShare.toFixed(1)}%)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-cyan-600" aria-hidden />
                    Interest ({result.interestShare.toFixed(1)}%)
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4">
            <h3 className="text-sm font-bold text-slate-950">Assumptions</h3>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">
              Contributions are added at the end of each compounding period. When inflation adjustment is enabled, the
              nominal future value is discounted by (1 + inflation)^years to express today&apos;s purchasing power.
              Estimates exclude withholding tax and fund fees.
            </p>
          </div>
        </div>
      </div>

      {/* Mobile sticky live summary bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {adjustForInflation ? "Today's value (real)" : "Future value"}
            </p>
            <p className="truncate font-mono text-lg font-bold text-slate-950 tabular-nums">
              {currencyFormatter.format(adjustForInflation ? result.realBalance : result.balance)}
            </p>
          </div>

          <div className="hidden text-right sm:block">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {adjustForInflation ? "Nominal value" : "Interest earned"}
            </p>
            <p className="font-mono text-sm font-semibold text-cyan-800 tabular-nums">
              {currencyFormatter.format(adjustForInflation ? result.balance : result.interestEarned)}
            </p>
          </div>

          <a
            href="#compound-results"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white active:bg-slate-800"
          >
            <span>Projection</span>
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
        {suffix && (
          <span className="flex items-center border-l border-slate-200 bg-slate-50 px-3 font-mono text-xs font-semibold text-slate-500">
            {suffix}
          </span>
        )}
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
      className="flex w-full items-center justify-between gap-3 text-left text-xs font-semibold text-slate-800"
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
  sublabel,
  emphasis = false,
  highlight = false,
  fullWidthOnMobile = false,
}: {
  label: string;
  value: string;
  sublabel?: string;
  emphasis?: boolean;
  highlight?: boolean;
  fullWidthOnMobile?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-3.5 sm:p-4 ${fullWidthOnMobile ? "col-span-2 sm:col-span-1" : ""} ${
        emphasis
          ? "border-slate-900 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 text-white shadow-sm"
          : highlight
            ? "border-cyan-200 bg-cyan-50/70 text-slate-950"
            : "border-slate-200/80 bg-slate-50/80 text-slate-950"
      }`}
    >
      <p
        className={`text-[11px] font-medium uppercase tracking-wider sm:text-xs ${
          emphasis ? "text-cyan-200/90" : highlight ? "text-cyan-800" : "text-slate-500"
        }`}
      >
        {label}
      </p>
      <p className="mt-1 font-mono text-lg font-bold tracking-tight tabular-nums sm:mt-1.5 sm:text-xl">{value}</p>
      {sublabel && <p className="mt-1 text-xs text-slate-600">{sublabel}</p>}
    </div>
  );
}
