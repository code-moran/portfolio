"use client";

import { ArrowDown, Check, Copy } from "lucide-react";
import { useMemo, useState } from "react";

type VatMode = "add" | "extract";

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const AMOUNT_PRESETS = [
  { label: "10k", value: 10000 },
  { label: "50k", value: 50000 },
  { label: "100k", value: 100000 },
  { label: "250k", value: 250000 },
  { label: "1M", value: 1000000 },
];

const VAT_RATES = [
  { label: "16% Standard", value: 16 },
  { label: "0% Zero-Rated", value: 0 },
];

function sanitizeAmount(value: number) {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

export default function VatCalculator() {
  const [mode, setMode] = useState<VatMode>("add");
  const [amount, setAmount] = useState(100000);
  const [vatRate, setVatRate] = useState(16);
  const [applyWhvat, setApplyWhvat] = useState(false);
  const [applyConsultancyWht, setApplyConsultancyWht] = useState(false);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const safeAmount = sanitizeAmount(amount);
    const safeRate = sanitizeAmount(vatRate);
    const rateDecimal = safeRate / 100;

    let netAmount = 0;
    let vatAmount = 0;
    let grossTotal = 0;

    if (mode === "add") {
      netAmount = safeAmount;
      vatAmount = netAmount * rateDecimal;
      grossTotal = netAmount + vatAmount;
    } else {
      grossTotal = safeAmount;
      netAmount = rateDecimal > 0 ? grossTotal / (1 + rateDecimal) : grossTotal;
      vatAmount = grossTotal - netAmount;
    }

    // Kenya Withholding VAT (2% of taxable value when buyer is a KRA-appointed WHVAT agent)
    const whvatAmount = applyWhvat && safeRate > 0 ? netAmount * 0.02 : 0;
    // Resident consultancy WHT (5% of net fee when >= KSh 24,000)
    const whtAmount = applyConsultancyWht && netAmount >= 24000 ? netAmount * 0.05 : 0;

    const netCashPayable = Math.max(0, grossTotal - whvatAmount - whtAmount);
    const vatBalanceToRemit = Math.max(0, vatAmount - whvatAmount);

    return {
      netAmount,
      vatAmount,
      grossTotal,
      whvatAmount,
      whtAmount,
      netCashPayable,
      vatBalanceToRemit,
    };
  }, [amount, applyConsultancyWht, applyWhvat, mode, vatRate]);

  async function handleCopyInvoice() {
    const lines = [
      `Invoice Summary (Kenya VAT @ ${vatRate}%)`,
      `Net Amount (Excl. VAT): ${currencyFormatter.format(result.netAmount)}`,
      `VAT (${vatRate}%): ${currencyFormatter.format(result.vatAmount)}`,
      `Gross Invoice Total: ${currencyFormatter.format(result.grossTotal)}`,
      ...(result.whvatAmount > 0 ? [`Less 2% Withholding VAT: -${currencyFormatter.format(result.whvatAmount)}`] : []),
      ...(result.whtAmount > 0 ? [`Less 5% Consultancy WHT: -${currencyFormatter.format(result.whtAmount)}`] : []),
      `Net Cash Payable by Client: ${currencyFormatter.format(result.netCashPayable)}`,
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
        {/* Mode Switch */}
        <div className="panel p-3.5 sm:p-4">
          <div className="flex flex-col-reverse gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-700 sm:text-xs">
                Calculation Direction
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600 sm:text-sm">
                {mode === "add"
                  ? "Add VAT: enter your pre-tax subtotal to calculate 16% Kenya VAT and the gross invoice total."
                  : "Extract VAT: enter a VAT-inclusive total to separate the net pre-tax subtotal and 16% VAT portion."}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="VAT mode"
              className="grid shrink-0 grid-cols-2 gap-1.5 rounded-xl border border-slate-200/90 bg-slate-50 p-1 sm:inline-flex"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "add"}
                onClick={() => setMode("add")}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:min-h-9 sm:text-sm ${
                  mode === "add" ? "bg-slate-950 text-white shadow-xs" : "text-slate-600 hover:bg-white"
                }`}
              >
                Add VAT
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "extract"}
                onClick={() => setMode("extract")}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:min-h-9 sm:text-sm ${
                  mode === "extract" ? "bg-slate-950 text-white shadow-xs" : "text-slate-600 hover:bg-white"
                }`}
              >
                Extract VAT
              </button>
            </div>
          </div>
        </div>

        <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-[0.88fr_1.12fr]">
          {/* Inputs */}
          <div className="panel p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-bold tracking-tight text-slate-950">Invoice inputs</h2>
              <div className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap">
                {AMOUNT_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setAmount(preset.value)}
                    className={`min-h-9 rounded-lg px-2 py-1.5 font-mono text-xs font-semibold transition-colors sm:min-h-8 sm:px-2.5 sm:py-1 ${
                      amount === preset.value
                        ? "bg-slate-950 text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <NumberField
                label={mode === "add" ? "Net amount (excluding VAT)" : "Gross total (including VAT)"}
                value={amount}
                onChange={setAmount}
                prefix="KSh"
              />

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">VAT rate</span>
                  <div className="flex gap-1.5">
                    {VAT_RATES.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => setVatRate(preset.value)}
                        className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                          vatRate === preset.value
                            ? "bg-slate-950 text-white"
                            : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-white"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-2">
                  <NumberField label="Custom VAT rate" value={vatRate} onChange={setVatRate} suffix="%" step={0.5} />
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <Toggle
                  label="Client withholds 2% WHVAT (appointed VAT agent)"
                  checked={applyWhvat}
                  onChange={setApplyWhvat}
                />
                <Toggle
                  label="Client withholds 5% Consultancy WHT (resident ≥ KSh 24k)"
                  checked={applyConsultancyWht}
                  onChange={setApplyConsultancyWht}
                />
              </div>
            </div>
          </div>

          {/* Results */}
          <div id="vat-results" className="scroll-mt-20 space-y-4 lg:sticky lg:top-20">
            <div className="panel p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold tracking-tight text-slate-950">Invoice breakdown</h2>
                <button
                  type="button"
                  onClick={handleCopyInvoice}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-white hover:text-slate-950"
                >
                  {copied ? <Check size={13} className="text-emerald-600" aria-hidden /> : <Copy size={13} aria-hidden />}
                  {copied ? "Copied!" : "Copy summary"}
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
                <Metric
                  label={applyWhvat || applyConsultancyWht ? "Net cash payable by client" : "Gross invoice total"}
                  value={currencyFormatter.format(
                    applyWhvat || applyConsultancyWht ? result.netCashPayable : result.grossTotal,
                  )}
                  emphasis
                  fullWidthOnMobile
                />
                <Metric label={`VAT (${vatRate}%)`} value={currencyFormatter.format(result.vatAmount)} />
                <Metric label="Net amount (excl. VAT)" value={currencyFormatter.format(result.netAmount)} />
                <Metric
                  label="Gross invoice total"
                  value={currencyFormatter.format(result.grossTotal)}
                  fullWidthOnMobile
                />
              </div>

              <div className="mt-5 divide-y divide-slate-200/80 border-t border-slate-200/80 pt-2">
                <Row label="Net taxable value (excl. VAT)" value={result.netAmount} />
                <Row label={`VAT charged (${vatRate}%)`} value={result.vatAmount} />
                <Row label="Total billed on eTIMS invoice" value={result.grossTotal} />
                {applyWhvat && <Row label="Less: 2% Withholding VAT (WHVAT)" value={-result.whvatAmount} />}
                {applyConsultancyWht && <Row label="Less: 5% Resident Consultancy WHT" value={-result.whtAmount} />}
                {(applyWhvat || applyConsultancyWht) && (
                  <Row label="Net cash transfer from client" value={result.netCashPayable} />
                )}
                {applyWhvat && <Row label="Remaining VAT to remit to KRA (14%)" value={result.vatBalanceToRemit} />}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky summary bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {applyWhvat || applyConsultancyWht ? "Net cash payable" : "Gross total"}
            </p>
            <p className="truncate font-mono text-lg font-bold text-slate-950 tabular-nums">
              {currencyFormatter.format(applyWhvat || applyConsultancyWht ? result.netCashPayable : result.grossTotal)}
            </p>
          </div>
          <a
            href="#vat-results"
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white"
          >
            <span>Breakdown</span>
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

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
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
      <p className={`text-[11px] font-medium uppercase tracking-wider sm:text-xs ${emphasis ? "text-cyan-200/90" : "text-slate-500"}`}>
        {label}
      </p>
      <p className="mt-1 font-mono text-lg font-bold tracking-tight tabular-nums sm:mt-1.5 sm:text-xl">{value}</p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2 text-xs sm:text-sm">
      <span className="text-slate-600">{label}</span>
      <span className="shrink-0 font-mono font-semibold text-slate-950 tabular-nums">
        {currencyFormatter.format(value)}
      </span>
    </div>
  );
}
