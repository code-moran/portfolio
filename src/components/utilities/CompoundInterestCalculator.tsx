"use client";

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

  const result = useMemo(() => {
    const safePrincipal = sanitizeAmount(principal);
    const safeMonthly = sanitizeAmount(monthlyContribution);
    const safeRate = sanitizeAmount(annualRate);
    const safeYears = sanitizeAmount(years);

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

    const principalShare = balance > 0 ? (safePrincipal / balance) * 100 : 0;
    const recurringShare = balance > 0 ? (recurringTotal / balance) * 100 : 0;
    const interestShare = Math.max(0, 100 - principalShare - recurringShare);

    return {
      balance,
      totalContributions,
      interestEarned,
      multiplier,
      principalShare,
      recurringShare,
      interestShare,
    };
  }, [annualRate, compoundFrequency, monthlyContribution, principal, years]);

  return (
    <section className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-start gap-6 lg:grid-cols-[0.88fr_1.12fr]">
        <div className="panel p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold tracking-tight text-slate-950">Investment inputs</h2>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick investment horizon presets">
              {YEAR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setYears(preset)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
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
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/40 px-3 py-2 text-sm font-medium text-slate-950 transition-colors focus:border-cyan-700 focus:bg-white"
              >
                <option value={1}>Annually</option>
                <option value={4}>Quarterly</option>
                <option value={12}>Monthly</option>
                <option value={365}>Daily</option>
              </select>
            </label>
          </div>
        </div>

        <div className="panel flex flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold tracking-tight text-slate-950">Projected growth</h2>
              {result.multiplier > 0 && (
                <span className="rounded-full border border-cyan-200/80 bg-cyan-50 px-3 py-1 font-mono text-xs font-semibold text-cyan-900 tabular-nums">
                  {result.multiplier.toFixed(2)}× total invested
                </span>
              )}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <Metric label="Future value" value={currencyFormatter.format(result.balance)} emphasis />
              <Metric label="Total invested" value={currencyFormatter.format(result.totalContributions)} />
              <Metric label="Interest earned" value={currencyFormatter.format(result.interestEarned)} />
            </div>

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

          <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4">
            <h3 className="text-sm font-bold text-slate-950">Assumptions</h3>
            <p className="mt-1.5 text-sm leading-6 text-slate-600">
              Contributions are added at the end of each compounding period. This is an estimate before withholding
              tax, management fees, inflation, and rate changes.
            </p>
          </div>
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
          className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-sm text-slate-950 tabular-nums placeholder:text-slate-400 focus:ring-0 focus:ring-offset-0"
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

function Metric({ label, value, emphasis = false }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        emphasis
          ? "border-slate-900 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 text-white shadow-sm"
          : "border-slate-200/80 bg-slate-50/80 text-slate-950"
      }`}
    >
      <p className={`text-xs font-medium uppercase tracking-wider ${emphasis ? "text-cyan-200/90" : "text-slate-500"}`}>
        {label}
      </p>
      <p className="mt-1.5 font-mono text-xl font-bold tracking-tight tabular-nums">{value}</p>
    </div>
  );
}
