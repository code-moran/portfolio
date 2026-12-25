"use client";

import { ArrowDown, Check, ChevronDown, Download, Share2 } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

type CalculatorMode = "grow" | "goal";
type ContributionTiming = "end" | "start";

type InitialValues = {
  mode?: CalculatorMode;
  principal?: number;
  monthlyContribution?: number;
  targetGoal?: number;
  annualRate?: number;
  years?: number;
  compoundFrequency?: number;
  whtRate?: number;
  annualFeeRate?: number;
  adjustForInflation?: boolean;
  inflationRate?: number;
  stepUpRate?: number;
  contributionTiming?: ContributionTiming;
};

type YearlyRow = {
  year: number;
  invested: number;
  netInterest: number;
  taxAndFees: number;
  balance: number;
  realBalance: number;
};

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0,
});

const compactCurrencyFormatter = new Intl.NumberFormat("en-KE", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const YEAR_PRESETS = [5, 10, 15, 20, 30];

const GOAL_PRESETS = [
  { label: "1M", value: 1000000 },
  { label: "5M", value: 5000000 },
  { label: "10M", value: 10000000 },
  { label: "20M", value: 20000000 },
  { label: "50M", value: 50000000 },
];

const KENYA_ASSET_PRESETS = [
  {
    id: "mmf",
    label: "MMF (~12%)",
    note: "Money Market Fund · 12% p.a. · 15% WHT",
    rate: 12,
    wht: 15,
    frequency: 12,
    fee: 0,
  },
  {
    id: "sacco",
    label: "SACCO (~11%)",
    note: "SACCO Dividends · 11% p.a. · 5% WHT",
    rate: 11,
    wht: 5,
    frequency: 1,
    fee: 0,
  },
  {
    id: "ifb",
    label: "Tax-Free IFB (~15%)",
    note: "Infrastructure Bond · 15% p.a. · 0% WHT",
    rate: 15,
    wht: 0,
    frequency: 4,
    fee: 0,
  },
  {
    id: "index",
    label: "Index Fund (~10%)",
    note: "Long-term Equity Index · 10% p.a. · 0% WHT",
    rate: 10,
    wht: 0,
    frequency: 12,
    fee: 0.2,
  },
];

const WHT_PRESETS = [
  { label: "0% IFB", value: 0 },
  { label: "5% SACCO", value: 5 },
  { label: "10% Bond", value: 10 },
  { label: "15% MMF", value: 15 },
];

function sanitizeAmount(value: number) {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

function parseNumParam(raw: string | null, fallback: number) {
  if (raw === null || raw.trim() === "") return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function CompoundInterestWithParams() {
  const searchParams = useSearchParams();
  const key = searchParams.toString();

  const initial: InitialValues = useMemo(() => {
    const modeParam = searchParams.get("mode");
    const timingParam = searchParams.get("timing");
    const infParam = searchParams.get("adj");

    return {
      mode: modeParam === "goal" ? "goal" : "grow",
      principal: parseNumParam(searchParams.get("p"), 100000),
      monthlyContribution: parseNumParam(searchParams.get("m"), 10000),
      targetGoal: parseNumParam(searchParams.get("goal"), 5000000),
      annualRate: parseNumParam(searchParams.get("r"), 12),
      years: parseNumParam(searchParams.get("y"), 10),
      compoundFrequency: parseNumParam(searchParams.get("f"), 12),
      whtRate: parseNumParam(searchParams.get("wht"), 15),
      annualFeeRate: parseNumParam(searchParams.get("fee"), 0),
      adjustForInflation: infParam === null ? true : infParam !== "0",
      inflationRate: parseNumParam(searchParams.get("inf"), 5.5),
      stepUpRate: parseNumParam(searchParams.get("step"), 0),
      contributionTiming: timingParam === "start" ? "start" : "end",
    };
  }, [searchParams]);

  return <CompoundInterestCalculatorInner key={key} initial={initial} />;
}

export default function CompoundInterestCalculator() {
  return (
    <Suspense fallback={<CompoundInterestCalculatorInner initial={{}} />}>
      <CompoundInterestWithParams />
    </Suspense>
  );
}

function CompoundInterestCalculatorInner({ initial }: { initial: InitialValues }) {
  const [mode, setMode] = useState<CalculatorMode>(initial.mode ?? "grow");
  const [principal, setPrincipal] = useState(initial.principal ?? 100000);
  const [monthlyContribution, setMonthlyContribution] = useState(initial.monthlyContribution ?? 10000);
  const [targetGoal, setTargetGoal] = useState(initial.targetGoal ?? 5000000);
  const [annualRate, setAnnualRate] = useState(initial.annualRate ?? 12);
  const [years, setYears] = useState(initial.years ?? 10);
  const [compoundFrequency, setCompoundFrequency] = useState(initial.compoundFrequency ?? 12);
  const [whtRate, setWhtRate] = useState(initial.whtRate ?? 15);
  const [annualFeeRate, setAnnualFeeRate] = useState(initial.annualFeeRate ?? 0);
  const [adjustForInflation, setAdjustForInflation] = useState(initial.adjustForInflation ?? true);
  const [inflationRate, setInflationRate] = useState(initial.inflationRate ?? 5.5);
  const [stepUpRate, setStepUpRate] = useState(initial.stepUpRate ?? 0);
  const [contributionTiming, setContributionTiming] = useState<ContributionTiming>(initial.contributionTiming ?? "end");

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const result = useMemo(() => {
    const safePrincipal = sanitizeAmount(principal);
    const safeMonthly = sanitizeAmount(monthlyContribution);
    const safeGoal = sanitizeAmount(targetGoal);
    const safeRate = sanitizeAmount(annualRate);
    const safeYears = Math.min(60, sanitizeAmount(years));
    const safeWht = Math.min(100, sanitizeAmount(whtRate));
    const safeFee = Math.min(25, sanitizeAmount(annualFeeRate));
    const safeInflation = sanitizeAmount(inflationRate);
    const safeStepUp = mode === "grow" ? Math.min(100, sanitizeAmount(stepUpRate)) : 0;

    const freq = [1, 4, 12, 365].includes(compoundFrequency) ? compoundFrequency : 12;
    const periods = Math.max(0, Math.round(safeYears * freq));

    const grossPeriodicRate = safeRate / 100 / freq;
    const feePeriodicRate = safeFee / 100 / freq;
    const whtMultiplier = 1 - safeWht / 100;
    const effectivePeriodicRate = Math.max(0, (grossPeriodicRate - feePeriodicRate) * whtMultiplier);

    // Reverse calculation when in "Reach a Goal" mode
    let effectiveMonthlyContribution = safeMonthly;
    let alreadyOnTrack = false;

    if (mode === "goal") {
      if (periods === 0) {
        effectiveMonthlyContribution = Math.max(0, safeGoal - safePrincipal);
        alreadyOnTrack = safePrincipal >= safeGoal;
      } else {
        const fvPrincipal = safePrincipal * Math.pow(1 + effectivePeriodicRate, periods);
        const gap = Math.max(0, safeGoal - fvPrincipal);
        if (gap <= 0) {
          effectiveMonthlyContribution = 0;
          alreadyOnTrack = true;
        } else if (effectivePeriodicRate === 0) {
          effectiveMonthlyContribution = (gap / periods) * (freq / 12);
        } else {
          const baseFactor = (Math.pow(1 + effectivePeriodicRate, periods) - 1) / effectivePeriodicRate;
          const factor = contributionTiming === "start" ? baseFactor * (1 + effectivePeriodicRate) : baseFactor;
          effectiveMonthlyContribution = (gap / factor) * (freq / 12);
        }
      }
    }

    // Period-by-period simulation to build exact totals & year-by-year schedule
    let balance = safePrincipal;
    let totalInvested = safePrincipal;
    let totalNetInterest = 0;
    let totalTaxAndFees = 0;
    const schedule: YearlyRow[] = [];

    for (let period = 1; period <= periods; period += 1) {
      const yearIndex = Math.floor((period - 1) / freq);
      const stepFactor = Math.pow(1 + safeStepUp / 100, yearIndex);
      const contribution = effectiveMonthlyContribution * (12 / freq) * stepFactor;

      if (contributionTiming === "start") {
        balance += contribution;
        totalInvested += contribution;
      }

      const grossInterest = balance * grossPeriodicRate;
      const feeCharge = balance * feePeriodicRate;
      const taxableInterest = Math.max(0, grossInterest - feeCharge);
      const whtCharge = taxableInterest * (safeWht / 100);
      const netInterest = Math.max(0, taxableInterest - whtCharge);

      balance += netInterest;
      totalNetInterest += netInterest;
      totalTaxAndFees += feeCharge + whtCharge;

      if (contributionTiming === "end") {
        balance += contribution;
        totalInvested += contribution;
      }

      if (period % freq === 0 || period === periods) {
        const elapsedYears = period / freq;
        const inflationFactor = Math.pow(1 + safeInflation / 100, elapsedYears);
        const realBalance = adjustForInflation && inflationFactor > 0 ? balance / inflationFactor : balance;

        schedule.push({
          year: Number(elapsedYears.toFixed(1)),
          invested: totalInvested,
          netInterest: totalNetInterest,
          taxAndFees: totalTaxAndFees,
          balance,
          realBalance,
        });
      }
    }

    const recurringTotal = Math.max(0, totalInvested - safePrincipal);
    const inflationFactor = Math.pow(1 + safeInflation / 100, safeYears);
    const realBalance = adjustForInflation && inflationFactor > 0 ? balance / inflationFactor : balance;
    const inflationLoss = adjustForInflation ? Math.max(0, balance - realBalance) : 0;

    // Effective annual after-tax/fee yield & Fisher real annual return
    const effectiveAnnualReturn = (Math.pow(1 + effectivePeriodicRate, freq) - 1) * 100;
    const realAnnualRate = ((1 + effectiveAnnualReturn / 100) / (1 + safeInflation / 100) - 1) * 100;
    const multiplier = totalInvested > 0 ? balance / totalInvested : 0;

    const crossoverYear = schedule.find((row) => row.netInterest >= row.invested)?.year ?? null;

    const principalShare = balance > 0 ? (safePrincipal / balance) * 100 : 0;
    const recurringShare = balance > 0 ? (recurringTotal / balance) * 100 : 0;
    const interestShare = Math.max(0, 100 - principalShare - recurringShare);

    return {
      balance,
      realBalance,
      inflationLoss,
      effectiveAnnualReturn,
      realAnnualRate,
      safeInflation,
      safeWht,
      safeFee,
      safeStepUp,
      totalInvested,
      totalNetInterest,
      totalTaxAndFees,
      effectiveMonthlyContribution,
      alreadyOnTrack,
      multiplier,
      crossoverYear,
      principalShare,
      recurringShare,
      interestShare,
      schedule,
    };
  }, [
    adjustForInflation,
    annualFeeRate,
    annualRate,
    compoundFrequency,
    contributionTiming,
    inflationRate,
    mode,
    monthlyContribution,
    principal,
    stepUpRate,
    targetGoal,
    whtRate,
    years,
  ]);

  const activeAdvancedSummary = [
    result.safeWht > 0 ? `${result.safeWht}% WHT` : "0% tax",
    adjustForInflation ? `${result.safeInflation}% inflation` : null,
    result.safeFee > 0 ? `${result.safeFee}% fee` : null,
    result.safeStepUp > 0 ? `+${result.safeStepUp}%/yr step-up` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  function applyAssetPreset(preset: (typeof KENYA_ASSET_PRESETS)[number]) {
    setActivePresetId(preset.id);
    setAnnualRate(preset.rate);
    setWhtRate(preset.wht);
    setCompoundFrequency(preset.frequency);
    setAnnualFeeRate(preset.fee);
  }

  async function handleCopyShareLink() {
    const params = new URLSearchParams({
      mode,
      p: String(principal),
      m: String(monthlyContribution),
      goal: String(targetGoal),
      r: String(annualRate),
      y: String(years),
      f: String(compoundFrequency),
      wht: String(whtRate),
      fee: String(annualFeeRate),
      adj: adjustForInflation ? "1" : "0",
      inf: String(inflationRate),
      step: String(stepUpRate),
      timing: contributionTiming,
    });
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      window.history.replaceState(null, "", `?${params.toString()}`);
    }
  }

  function handleExportCsv() {
    const headers = [
      "Year",
      "Total Invested (KES)",
      "Net Interest Earned (KES)",
      "Tax & Fees Paid (KES)",
      "Future Value Nominal (KES)",
      "Today's Purchasing Power (KES)",
    ];
    const rows = result.schedule.map((row) => [
      row.year,
      Math.round(row.invested),
      Math.round(row.netInterest),
      Math.round(row.taxAndFees),
      Math.round(row.balance),
      Math.round(row.realBalance),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `compound-interest-${mode}-${years}y.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="px-4 py-5 pb-24 sm:px-6 sm:py-8 sm:pb-24 lg:px-8 lg:pb-8">
      <div className="mx-auto max-w-7xl space-y-4">
        {/* Mode + 1-Tap Kenya Asset Presets */}
        <div className="panel p-3.5 sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Calculator mode"
              className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200/90 bg-slate-50 p-1 sm:inline-flex"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "grow"}
                onClick={() => setMode("grow")}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:min-h-9 sm:text-sm ${
                  mode === "grow" ? "bg-slate-950 text-white shadow-xs" : "text-slate-600 hover:bg-white hover:text-slate-950"
                }`}
              >
                Project growth
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "goal"}
                onClick={() => setMode("goal")}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:min-h-9 sm:text-sm ${
                  mode === "goal" ? "bg-slate-950 text-white shadow-xs" : "text-slate-600 hover:bg-white hover:text-slate-950"
                }`}
              >
                Reach a goal
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Presets:
              </span>
              {KENYA_ASSET_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.note}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => applyAssetPreset(preset)}
                  className={`min-h-9 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors sm:min-h-8 ${
                    activePresetId === preset.id
                      ? "border-cyan-300 bg-cyan-50 text-cyan-950"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white hover:text-slate-950"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[0.88fr_1.12fr]">
          {/* Left Column: Inputs */}
          <div className="panel p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-bold tracking-tight text-slate-950">
                {mode === "goal" ? "Your savings goal" : "Investment inputs"}
              </h2>
              <div
                className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap"
                role="group"
                aria-label="Quick investment horizon presets"
              >
                {YEAR_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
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

            <div className="mt-4 space-y-3.5">
              {mode === "goal" ? (
                <>
                  <div>
                    <NumberField label="Target goal amount" value={targetGoal} onChange={setTargetGoal} prefix="KSh" />
                    <div className="mt-2 grid grid-cols-5 gap-1.5" role="group" aria-label="Quick goal presets">
                      {GOAL_PRESETS.map((preset) => (
                        <button
                          key={preset.value}
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => setTargetGoal(preset.value)}
                          className={`min-h-8 rounded-lg px-2 py-1 font-mono text-xs font-semibold transition-colors ${
                            targetGoal === preset.value
                              ? "bg-slate-950 text-white"
                              : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <NumberField label="Starting amount" value={principal} onChange={setPrincipal} prefix="KSh" />
                </>
              ) : (
                <>
                  <NumberField label="Initial amount" value={principal} onChange={setPrincipal} prefix="KSh" />
                  <NumberField
                    label="Monthly contribution"
                    value={monthlyContribution}
                    onChange={setMonthlyContribution}
                    prefix="KSh"
                  />
                </>
              )}

              <div className="grid gap-3.5 sm:grid-cols-2">
                <NumberField
                  label="Expected annual return"
                  value={annualRate}
                  onChange={(value) => {
                    setActivePresetId(null);
                    setAnnualRate(value);
                  }}
                  suffix="%"
                  step={0.1}
                />
                <NumberField label="Time horizon" value={years} onChange={setYears} suffix="yrs" step={0.5} />
              </div>

              {/* Collapsible Advanced Options */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/50">
                <button
                  type="button"
                  aria-expanded={showAdvanced}
                  onClick={() => setShowAdvanced((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left text-xs font-semibold text-slate-800 transition-colors hover:text-slate-950"
                >
                  <span className="min-w-0">
                    <span className="block">Tax, inflation &amp; advanced options</span>
                    <span className="mt-0.5 block truncate font-mono text-[11px] font-medium text-cyan-800">
                      {activeAdvancedSummary}
                    </span>
                  </span>
                  <ChevronDown
                    size={16}
                    aria-hidden
                    className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                      showAdvanced ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {showAdvanced && (
                  <div className="space-y-4 border-t border-slate-200/80 p-3.5">
                    {/* Withholding tax */}
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-xs font-semibold text-slate-700">Withholding tax on interest</span>
                        <div className="flex flex-wrap gap-1">
                          {WHT_PRESETS.map((preset) => (
                            <button
                              key={preset.value}
                              type="button"
                              onClick={() => {
                                setActivePresetId(null);
                                setWhtRate(preset.value);
                              }}
                              className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                                whtRate === preset.value
                                  ? "bg-slate-950 text-white"
                                  : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                              }`}
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="mt-2 grid gap-3 sm:grid-cols-2">
                        <NumberField
                          label="Custom WHT rate"
                          value={whtRate}
                          onChange={(value) => {
                            setActivePresetId(null);
                            setWhtRate(value);
                          }}
                          suffix="%"
                          step={0.5}
                        />
                        <NumberField
                          label="Annual fund fee"
                          value={annualFeeRate}
                          onChange={(value) => {
                            setActivePresetId(null);
                            setAnnualFeeRate(value);
                          }}
                          suffix="%"
                          step={0.1}
                        />
                      </div>
                    </div>

                    {/* Inflation */}
                    <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-white p-3">
                      <Toggle
                        label="Adjust for annual inflation"
                        checked={adjustForInflation}
                        onChange={setAdjustForInflation}
                      />
                      {adjustForInflation && (
                        <NumberField
                          label="Expected annual inflation"
                          value={inflationRate}
                          onChange={setInflationRate}
                          suffix="%"
                          step={0.1}
                        />
                      )}
                    </div>

                    {/* Step-up (grow mode only) */}
                    {mode === "grow" && (
                      <NumberField
                        label="Annual contribution step-up (increase savings each year)"
                        value={stepUpRate}
                        onChange={setStepUpRate}
                        suffix="%/yr"
                        step={1}
                      />
                    )}

                    {/* Compounding frequency & timing */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="text-xs font-semibold text-slate-700">Compounding</span>
                        <select
                          value={compoundFrequency}
                          onChange={(event) => setCompoundFrequency(Number(event.target.value))}
                          className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base font-medium text-slate-950 transition-colors focus:border-cyan-700 sm:min-h-10 sm:text-sm"
                        >
                          <option value={1}>Annually</option>
                          <option value={4}>Quarterly</option>
                          <option value={12}>Monthly</option>
                          <option value={365}>Daily</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-xs font-semibold text-slate-700">Deposit timing</span>
                        <select
                          value={contributionTiming}
                          onChange={(event) => setContributionTiming(event.target.value as ContributionTiming)}
                          className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base font-medium text-slate-950 transition-colors focus:border-cyan-700 sm:min-h-10 sm:text-sm"
                        >
                          <option value="end">End of period</option>
                          <option value="start">Start of period</option>
                        </select>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Results, Visual Chart & Year-by-Year Schedule */}
          <div id="compound-results" className="scroll-mt-20 space-y-4 lg:sticky lg:top-20">
            <div className="panel p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold tracking-tight text-slate-950">
                  {mode === "goal" ? "Monthly plan to reach your goal" : "Projected growth"}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-950"
                  >
                    {copiedLink ? <Check size={13} className="text-emerald-600" aria-hidden /> : <Share2 size={13} aria-hidden />}
                    <span>{copiedLink ? "Link copied" : "Share"}</span>
                  </button>
                  {result.schedule.length > 0 && (
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-950"
                    >
                      <Download size={13} aria-hidden />
                      <span>CSV</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
                  Net yield: {result.effectiveAnnualReturn.toFixed(2)}%/yr
                </span>
                {adjustForInflation && (
                  <span className="rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-900 tabular-nums">
                    Real return: {result.realAnnualRate.toFixed(2)}%/yr
                  </span>
                )}
                {result.multiplier > 0 && (
                  <span className="rounded-full border border-cyan-200/80 bg-cyan-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-900 tabular-nums">
                    {result.multiplier.toFixed(2)}× invested
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
                {mode === "goal" ? (
                  <>
                    <Metric
                      label="Required monthly saving"
                      value={
                        result.alreadyOnTrack
                          ? "KSh 0"
                          : currencyFormatter.format(result.effectiveMonthlyContribution)
                      }
                      sublabel={
                        result.alreadyOnTrack
                          ? "Starting amount already reaches your goal"
                          : `For ${years} years at ${result.effectiveAnnualReturn.toFixed(1)}% net`
                      }
                      emphasis
                      fullWidthOnMobile
                    />
                    <Metric
                      label={adjustForInflation ? "Goal in today's KES" : "Target goal"}
                      value={currencyFormatter.format(adjustForInflation ? result.realBalance : result.balance)}
                      sublabel={
                        adjustForInflation
                          ? `Nominal target: ${currencyFormatter.format(result.balance)}`
                          : undefined
                      }
                      highlight
                      fullWidthOnMobile
                    />
                  </>
                ) : (
                  <>
                    <Metric
                      label={result.safeWht > 0 || result.safeFee > 0 ? "Future value (after tax)" : "Future value"}
                      value={currencyFormatter.format(result.balance)}
                      emphasis
                      fullWidthOnMobile
                    />
                    {adjustForInflation ? (
                      <Metric
                        label="Today's purchasing power"
                        value={currencyFormatter.format(result.realBalance)}
                        sublabel={`Adjusted for ${result.safeInflation}% inflation`}
                        highlight
                        fullWidthOnMobile
                      />
                    ) : (
                      <Metric
                        label="Net interest earned"
                        value={currencyFormatter.format(result.totalNetInterest)}
                        highlight
                        fullWidthOnMobile
                      />
                    )}
                  </>
                )}

                <Metric label="Total invested" value={currencyFormatter.format(result.totalInvested)} />
                <Metric
                  label={adjustForInflation || mode === "goal" ? "Net interest earned" : "Tax & fees paid"}
                  value={currencyFormatter.format(
                    adjustForInflation || mode === "goal" ? result.totalNetInterest : result.totalTaxAndFees,
                  )}
                />
              </div>

              {/* Plain-English Insights */}
              <div className="mt-4 space-y-2">
                {result.totalTaxAndFees > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                    <span>Total withholding tax &amp; fees deducted</span>
                    <span className="font-mono font-bold text-slate-950 tabular-nums">
                      −{currencyFormatter.format(result.totalTaxAndFees)}
                    </span>
                  </div>
                )}
                {adjustForInflation && result.inflationLoss > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950">
                    <span>Purchasing power eroded by inflation over {years} years</span>
                    <span className="font-mono font-bold tabular-nums">
                      −{currencyFormatter.format(result.inflationLoss)}
                    </span>
                  </div>
                )}
                {result.crossoverYear !== null && (
                  <p className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3.5 py-2.5 text-xs font-medium text-emerald-950">
                    Compounding milestone: your net interest overtakes your total contributions around{" "}
                    <strong className="font-semibold">Year {result.crossoverYear}</strong>.
                  </p>
                )}
              </div>

              {/* Lightweight SVG Growth Chart */}
              {result.schedule.length >= 2 && (
                <GrowthChart schedule={result.schedule} showReal={adjustForInflation} />
              )}

              {/* Composition bar */}
              {result.balance > 0 && (
                <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>Final balance composition</span>
                    <span className="font-mono text-cyan-800 tabular-nums">
                      {result.interestShare.toFixed(1)}% compound growth
                    </span>
                  </div>
                  <div
                    className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
                    role="img"
                    aria-label={`Initial amount ${result.principalShare.toFixed(1)}%, recurring contributions ${result.recurringShare.toFixed(1)}%, net interest ${result.interestShare.toFixed(1)}%`}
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
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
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

            {/* Collapsible Year-by-Year Schedule */}
            {result.schedule.length > 0 && (
              <div className="panel overflow-hidden">
                <button
                  type="button"
                  aria-expanded={showSchedule}
                  onClick={() => setShowSchedule((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold text-slate-950 transition-colors hover:bg-slate-50 sm:px-6"
                >
                  <span>Year-by-year growth schedule ({result.schedule.length} yrs)</span>
                  <ChevronDown
                    size={17}
                    aria-hidden
                    className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                      showSchedule ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {showSchedule && (
                  <div className="overflow-x-auto border-t border-slate-200/80 px-4 pb-4 sm:px-6">
                    <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                          <th className="py-2.5 pr-3 font-semibold">Year</th>
                          <th className="py-2.5 pr-3 text-right font-semibold">Invested</th>
                          <th className="py-2.5 pr-3 text-right font-semibold">Net Interest</th>
                          <th className="py-2.5 pr-3 text-right font-semibold">Balance</th>
                          {adjustForInflation && (
                            <th className="py-2.5 text-right font-semibold">Today&apos;s Value</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70 font-mono tabular-nums">
                        {result.schedule.map((row) => (
                          <tr key={row.year} className="hover:bg-slate-50/80">
                            <td className="py-2 pr-3 font-semibold text-slate-950">Yr {row.year}</td>
                            <td className="py-2 pr-3 text-right text-slate-600">
                              {currencyFormatter.format(row.invested)}
                            </td>
                            <td className="py-2 pr-3 text-right text-cyan-800">
                              {currencyFormatter.format(row.netInterest)}
                            </td>
                            <td className="py-2 pr-3 text-right font-semibold text-slate-950">
                              {currencyFormatter.format(row.balance)}
                            </td>
                            {adjustForInflation && (
                              <td className="py-2 text-right text-emerald-800">
                                {currencyFormatter.format(row.realBalance)}
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile sticky live summary bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {mode === "goal"
                ? "Monthly saving needed"
                : adjustForInflation
                  ? "Today's value (real)"
                  : "Future value"}
            </p>
            <p className="truncate font-mono text-lg font-bold text-slate-950 tabular-nums">
              {mode === "goal"
                ? currencyFormatter.format(result.effectiveMonthlyContribution)
                : currencyFormatter.format(adjustForInflation ? result.realBalance : result.balance)}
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

function GrowthChart({ schedule, showReal }: { schedule: YearlyRow[]; showReal: boolean }) {
  const width = 560;
  const height = 180;
  const padX = 12;
  const padTop = 14;
  const padBottom = 26;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(1, ...schedule.map((row) => row.balance));
  const count = schedule.length;

  const xAt = (index: number) => padX + (count <= 1 ? 0 : (index / (count - 1)) * plotW);
  const yAt = (value: number) => padTop + plotH - (value / maxVal) * plotH;

  const balancePoints = schedule.map((row, idx) => `${xAt(idx).toFixed(1)},${yAt(row.balance).toFixed(1)}`).join(" ");
  const investedPoints = schedule.map((row, idx) => `${xAt(idx).toFixed(1)},${yAt(row.invested).toFixed(1)}`).join(" ");
  const realPoints = schedule.map((row, idx) => `${xAt(idx).toFixed(1)},${yAt(row.realBalance).toFixed(1)}`).join(" ");

  const balanceArea = `${padX},${padTop + plotH} ${balancePoints} ${xAt(count - 1).toFixed(1)},${padTop + plotH}`;
  const investedArea = `${padX},${padTop + plotH} ${investedPoints} ${xAt(count - 1).toFixed(1)},${padTop + plotH}`;

  const last = schedule[count - 1];

  return (
    <div className="mt-4 rounded-xl border border-slate-200/80 bg-white p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-800">Growth over time</span>
        <span className="font-mono text-[11px] text-slate-500">
          Peak: KSh {compactCurrencyFormatter.format(last.balance)}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-2 h-40 w-full overflow-visible"
        role="img"
        aria-label={`Projected growth curve from Year 1 to Year ${last.year}, reaching ${currencyFormatter.format(last.balance)}`}
      >
        <line x1={padX} y1={padTop + plotH} x2={width - padX} y2={padTop + plotH} stroke="#e2e8f0" strokeWidth="1" />
        <line
          x1={padX}
          y1={padTop + plotH / 2}
          x2={width - padX}
          y2={padTop + plotH / 2}
          stroke="#f1f5f9"
          strokeDasharray="4 4"
          strokeWidth="1"
        />

        <polygon points={balanceArea} fill="rgba(8, 145, 178, 0.14)" />
        <polygon points={investedArea} fill="rgba(15, 23, 42, 0.1)" />

        <polyline fill="none" stroke="#0891b2" strokeWidth="2.5" strokeLinejoin="round" points={balancePoints} />
        <polyline fill="none" stroke="#334155" strokeWidth="2" strokeLinejoin="round" points={investedPoints} />
        {showReal && (
          <polyline
            fill="none"
            stroke="#059669"
            strokeWidth="2"
            strokeDasharray="5 4"
            strokeLinejoin="round"
            points={realPoints}
          />
        )}

        <text x={padX} y={height - 6} fontSize="11" fill="#64748b" fontFamily="monospace">
          Yr {schedule[0].year}
        </text>
        <text x={width - padX} y={height - 6} fontSize="11" fill="#64748b" textAnchor="end" fontFamily="monospace">
          Yr {last.year}
        </text>
      </svg>

      <div className="mt-1 flex flex-wrap gap-3 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-cyan-600" aria-hidden />
          Future value
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-slate-700" aria-hidden />
          Total invested
        </span>
        {showReal && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3 border-t-2 border-dashed border-emerald-600" aria-hidden />
            Today&apos;s value (real)
          </span>
        )}
      </div>
    </div>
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
      className="flex min-h-10 w-full items-center justify-between gap-3 text-left text-xs font-semibold text-slate-800"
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
      {sublabel && (
        <p className={`mt-1 text-[11px] ${emphasis ? "text-slate-300" : "text-slate-600"}`}>{sublabel}</p>
      )}
    </div>
  );
}
