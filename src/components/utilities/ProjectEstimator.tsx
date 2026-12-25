"use client";

import { ArrowDown, Check, Copy, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

type Mode = "quote" | "rate";
type Currency = "KES" | "USD";

type Phase = {
  id: string;
  name: string;
  hours: number;
};

const DEFAULT_PHASES: Phase[] = [
  { id: "p1", name: "Discovery, Scoping & Architecture", hours: 16 },
  { id: "p2", name: "UI/UX Design & Prototyping", hours: 24 },
  { id: "p3", name: "Full-Stack Implementation", hours: 80 },
  { id: "p4", name: "Testing, QA & Cloud Deployment", hours: 20 },
];

function sanitizeAmount(value: number) {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

export default function ProjectEstimator() {
  const [mode, setMode] = useState<Mode>("quote");
  const [currency, setCurrency] = useState<Currency>("KES");

  // Quote builder state
  const [phases, setPhases] = useState<Phase[]>(DEFAULT_PHASES);
  const [hourlyRate, setHourlyRate] = useState(4500);
  const [contingencyPct, setContingencyPct] = useState(15);
  const [hoursPerWeek, setHoursPerWeek] = useState(30);
  const [includeVat, setIncludeVat] = useState(false);

  // Reverse day-rate calculator state
  const [targetMonthlyNet, setTargetMonthlyNet] = useState(250000);
  const [billableDaysPerMonth, setBillableDaysPerMonth] = useState(16);
  const [hoursPerDay, setHoursPerDay] = useState(7);
  const [taxAndOverheadPct, setTaxAndOverheadPct] = useState(30);

  const [copied, setCopied] = useState(false);

  const formatter = useMemo(
    () =>
      new Intl.NumberFormat(currency === "KES" ? "en-KE" : "en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }),
    [currency],
  );

  function switchCurrency(next: Currency) {
    if (next === currency) return;
    setCurrency(next);
    if (next === "USD") {
      setHourlyRate(45);
      setTargetMonthlyNet(3500);
    } else {
      setHourlyRate(4500);
      setTargetMonthlyNet(250000);
    }
  }

  const quoteResult = useMemo(() => {
    const safeRate = sanitizeAmount(hourlyRate);
    const safeContingency = sanitizeAmount(contingencyPct);
    const safeWeekly = Math.max(1, sanitizeAmount(hoursPerWeek));

    const totalHours = phases.reduce((sum, p) => sum + sanitizeAmount(p.hours), 0);
    const baseSubtotal = totalHours * safeRate;
    const contingencyAmount = baseSubtotal * (safeContingency / 100);
    const netQuote = baseSubtotal + contingencyAmount;
    const vatAmount = includeVat ? netQuote * 0.16 : 0;
    const grandTotal = netQuote + vatAmount;
    const estimatedWeeks = totalHours / safeWeekly;

    return {
      totalHours,
      baseSubtotal,
      contingencyAmount,
      netQuote,
      vatAmount,
      grandTotal,
      estimatedWeeks,
    };
  }, [contingencyPct, hourlyRate, hoursPerWeek, includeVat, phases]);

  const rateResult = useMemo(() => {
    const safeTarget = sanitizeAmount(targetMonthlyNet);
    const safeDays = Math.max(1, sanitizeAmount(billableDaysPerMonth));
    const safeHoursPerDay = Math.max(1, sanitizeAmount(hoursPerDay));
    const safeBuffer = Math.min(80, sanitizeAmount(taxAndOverheadPct));

    const requiredGrossMonthly = safeTarget / (1 - safeBuffer / 100);
    const dayRate = requiredGrossMonthly / safeDays;
    const recommendedHourly = dayRate / safeHoursPerDay;
    const annualGross = requiredGrossMonthly * 12;

    return {
      requiredGrossMonthly,
      dayRate,
      recommendedHourly,
      annualGross,
    };
  }, [billableDaysPerMonth, hoursPerDay, targetMonthlyNet, taxAndOverheadPct]);

  function updatePhase(id: string, patch: Partial<Phase>) {
    setPhases((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  function addPhase() {
    setPhases((prev) => [...prev, { id: `p_${Date.now().toString(36)}`, name: "New deliverable", hours: 12 }]);
  }

  function removePhase(id: string) {
    setPhases((prev) => (prev.length > 1 ? prev.filter((p) => p.id !== id) : prev));
  }

  async function handleCopyQuote() {
    const lines = [
      "Project Scope & Estimate",
      ...phases.map((p) => `- ${p.name || "Phase"}: ${p.hours} hrs (${formatter.format(p.hours * hourlyRate)})`),
      "",
      `Total Hours: ${quoteResult.totalHours} hrs (~${quoteResult.estimatedWeeks.toFixed(1)} weeks)`,
      `Base Subtotal: ${formatter.format(quoteResult.baseSubtotal)}`,
      `Contingency (${contingencyPct}%): ${formatter.format(quoteResult.contingencyAmount)}`,
      ...(includeVat ? [`VAT (16%): ${formatter.format(quoteResult.vatAmount)}`] : []),
      `Estimated Total: ${formatter.format(quoteResult.grandTotal)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <section className="px-4 py-5 pb-24 sm:px-6 sm:py-8 sm:pb-24 lg:px-8 lg:pb-8">
      <div className="mx-auto max-w-7xl space-y-4">
        {/* Mode + Currency Bar */}
        <div className="panel p-3.5 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Estimator mode"
              className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200/90 bg-slate-50 p-1 sm:inline-flex"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "quote"}
                onClick={() => setMode("quote")}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:min-h-9 sm:text-sm ${
                  mode === "quote" ? "bg-slate-950 text-white shadow-xs" : "text-slate-600 hover:bg-white"
                }`}
              >
                Project quote
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "rate"}
                onClick={() => setMode("rate")}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:min-h-9 sm:text-sm ${
                  mode === "rate" ? "bg-slate-950 text-white shadow-xs" : "text-slate-600 hover:bg-white"
                }`}
              >
                Day-rate calculator
              </button>
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
              {(["KES", "USD"] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => switchCurrency(cur)}
                  className={`rounded-lg px-3 py-1.5 font-mono font-semibold transition-colors ${
                    currency === cur ? "bg-slate-950 text-white" : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>
        </div>

        {mode === "quote" ? (
          <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[1.02fr_0.98fr]">
            {/* Scope & Phases */}
            <div className="panel p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold tracking-tight text-slate-950">Project phases &amp; hours</h2>
                <button
                  type="button"
                  onClick={addPhase}
                  className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-slate-950 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Plus size={13} aria-hidden />
                  Add phase
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {phases.map((phase) => (
                  <div
                    key={phase.id}
                    className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:flex-row sm:items-center"
                  >
                    <input
                      type="text"
                      value={phase.name}
                      onChange={(event) => updatePhase(phase.id, { name: event.target.value })}
                      placeholder="Deliverable name"
                      className="min-h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-950 focus:border-cyan-700"
                    />
                    <div className="flex items-center gap-2">
                      <div className="flex w-28 overflow-hidden rounded-lg border border-slate-200 bg-white">
                        <input
                          type="number"
                          min={0}
                          value={phase.hours}
                          onChange={(event) =>
                            updatePhase(phase.id, { hours: sanitizeAmount(Number(event.target.value)) })
                          }
                          aria-label={`Hours for ${phase.name}`}
                          className="min-h-10 w-full px-2.5 py-1.5 font-mono text-sm text-slate-950 tabular-nums focus:ring-0"
                        />
                        <span className="flex items-center border-l border-slate-200 bg-slate-50 px-2 font-mono text-[11px] text-slate-500">
                          hrs
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removePhase(phase.id)}
                        disabled={phases.length <= 1}
                        aria-label={`Remove ${phase.name}`}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-30"
                      >
                        <Trash2 size={15} aria-hidden />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 grid gap-3.5 sm:grid-cols-3">
                <NumberField
                  label={`Hourly rate (${currency})`}
                  value={hourlyRate}
                  onChange={setHourlyRate}
                  prefix={currency === "KES" ? "KSh" : "$"}
                />
                <NumberField
                  label="Contingency buffer"
                  value={contingencyPct}
                  onChange={setContingencyPct}
                  suffix="%"
                />
                <NumberField
                  label="Capacity / week"
                  value={hoursPerWeek}
                  onChange={setHoursPerWeek}
                  suffix="hrs"
                />
              </div>

              <div className="mt-4">
                <Toggle
                  label="Include 16% VAT on client quote"
                  checked={includeVat}
                  onChange={setIncludeVat}
                />
              </div>
            </div>

            {/* Quote Summary */}
            <div id="estimator-results" className="panel scroll-mt-20 p-4 sm:p-6 lg:sticky lg:top-20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold tracking-tight text-slate-950">Client quote summary</h2>
                <button
                  type="button"
                  onClick={handleCopyQuote}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-white hover:text-slate-950"
                >
                  {copied ? <Check size={13} className="text-emerald-600" aria-hidden /> : <Copy size={13} aria-hidden />}
                  {copied ? "Quote copied!" : "Copy quote"}
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
                <Metric
                  label="Estimated project total"
                  value={formatter.format(quoteResult.grandTotal)}
                  sublabel={`${quoteResult.totalHours} hrs · ~${quoteResult.estimatedWeeks.toFixed(1)} weeks`}
                  emphasis
                  fullWidthOnMobile
                />
                <Metric label="Base build subtotal" value={formatter.format(quoteResult.baseSubtotal)} />
                <Metric
                  label={`Contingency (${contingencyPct}%)`}
                  value={formatter.format(quoteResult.contingencyAmount)}
                />
              </div>

              <div className="mt-5 divide-y divide-slate-200/80 border-t border-slate-200/80 pt-2">
                {phases.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3 py-2 text-xs sm:text-sm">
                    <span className="truncate text-slate-600">
                      {p.name || "Untitled phase"} <span className="font-mono text-slate-400">({p.hours}h)</span>
                    </span>
                    <span className="shrink-0 font-mono font-semibold text-slate-950 tabular-nums">
                      {formatter.format(p.hours * hourlyRate)}
                    </span>
                  </div>
                ))}
                {includeVat && (
                  <div className="flex items-center justify-between gap-3 py-2 text-xs sm:text-sm">
                    <span className="text-slate-600">VAT (16%)</span>
                    <span className="shrink-0 font-mono font-semibold text-slate-950 tabular-nums">
                      {formatter.format(quoteResult.vatAmount)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Reverse Day-Rate Calculator */
          <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[0.88fr_1.12fr]">
            <div className="panel p-4 sm:p-6">
              <h2 className="text-base font-bold tracking-tight text-slate-950">Income &amp; capacity targets</h2>
              <div className="mt-4 space-y-3.5">
                <NumberField
                  label="Target monthly take-home income"
                  value={targetMonthlyNet}
                  onChange={setTargetMonthlyNet}
                  prefix={currency === "KES" ? "KSh" : "$"}
                />
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <NumberField
                    label="Billable days / month"
                    value={billableDaysPerMonth}
                    onChange={setBillableDaysPerMonth}
                    suffix="days"
                  />
                  <NumberField
                    label="Billable hours / day"
                    value={hoursPerDay}
                    onChange={setHoursPerDay}
                    suffix="hrs"
                  />
                </div>
                <NumberField
                  label="Tax, leave &amp; overhead buffer"
                  value={taxAndOverheadPct}
                  onChange={setTaxAndOverheadPct}
                  suffix="%"
                />
              </div>
            </div>

            <div id="estimator-results" className="panel scroll-mt-20 p-4 sm:p-6 lg:sticky lg:top-20">
              <h2 className="text-base font-bold tracking-tight text-slate-950">Recommended consulting rates</h2>
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
                <Metric
                  label="Recommended day rate"
                  value={formatter.format(rateResult.dayRate)}
                  sublabel={`At ${billableDaysPerMonth} billable days/month`}
                  emphasis
                  fullWidthOnMobile
                />
                <Metric label="Recommended hourly rate" value={formatter.format(rateResult.recommendedHourly)} />
                <Metric label="Gross monthly billing" value={formatter.format(rateResult.requiredGrossMonthly)} />
                <Metric
                  label="Annualized gross revenue"
                  value={formatter.format(rateResult.annualGross)}
                  fullWidthOnMobile
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile sticky summary bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {mode === "quote" ? "Project estimate" : "Recommended day rate"}
            </p>
            <p className="truncate font-mono text-lg font-bold text-slate-950 tabular-nums">
              {mode === "quote" ? formatter.format(quoteResult.grandTotal) : formatter.format(rateResult.dayRate)}
            </p>
          </div>
          <a
            href="#estimator-results"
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
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const displayValue = isFocused ? draft : String(value);

  return (
    <label className="block">
      <span className="text-xs font-semibold text-slate-700">{label}</span>
      <div className="mt-1.5 flex overflow-hidden rounded-xl border border-slate-300 bg-slate-50/40 transition-colors focus-within:border-cyan-700 focus-within:bg-white focus-within:ring-2 focus-within:ring-cyan-600/20">
        {prefix && (
          <span className="flex items-center border-r border-slate-200 bg-slate-50 px-2.5 font-mono text-xs font-semibold text-slate-500">
            {prefix}
          </span>
        )}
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
          onBlur={() => setIsFocused(false)}
          onChange={(event) => {
            const raw = event.target.value;
            setDraft(raw);
            onChange(raw.trim() === "" ? 0 : sanitizeAmount(Number(raw)));
          }}
          className="min-h-11 min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-base text-slate-950 tabular-nums placeholder:text-slate-400 focus:ring-0 focus:ring-offset-0 sm:min-h-10 sm:text-sm"
        />
        {suffix && (
          <span className="flex items-center border-l border-slate-200 bg-slate-50 px-2.5 font-mono text-xs font-semibold text-slate-500">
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
      className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
        checked ? "border-cyan-200 bg-cyan-50/60 text-slate-900" : "border-slate-200 bg-slate-50/70 text-slate-600"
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
