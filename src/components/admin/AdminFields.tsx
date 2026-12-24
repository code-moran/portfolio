"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";

export function SectionCard({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-950">{title}</h2>
          {description && <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">{description}</p>}
        </div>
        {action}
      </div>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  hint,
  counter,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  hint?: string;
  counter?: { current: number; max: number };
}) {
  const overLimit = counter ? counter.current > counter.max : false;

  return (
    <label className="block">
      <span className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
        <span>{label}</span>
        {counter && (
          <span
            className={`font-mono text-[11px] tabular-nums ${
              overLimit ? "font-bold text-amber-700" : "text-slate-400"
            }`}
          >
            {counter.current}/{counter.max}
          </span>
        )}
      </span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 min-h-10 w-full rounded-xl border border-slate-300 bg-slate-50/40 px-3.5 py-2 text-base text-slate-950 transition-colors placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white sm:text-sm"
      />
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
  hint,
  counter,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  hint?: string;
  counter?: { current: number; max: number };
}) {
  const overLimit = counter ? counter.current > counter.max : false;

  return (
    <label className="block">
      <span className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700">
        <span>{label}</span>
        {counter && (
          <span
            className={`font-mono text-[11px] tabular-nums ${
              overLimit ? "font-bold text-amber-700" : "text-slate-400"
            }`}
          >
            {counter.current}/{counter.max}
          </span>
        )}
      </span>
      <textarea
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/40 px-3.5 py-2.5 text-base leading-6 text-slate-950 transition-colors placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white sm:text-sm"
      />
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function TagInput({
  label,
  tags,
  onChange,
  placeholder = "Type and press Enter...",
}: {
  label: string;
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  function commitTag(raw: string) {
    const items = raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (items.length === 0) return;

    const existing = new Set(tags.map((t) => t.toLowerCase()));
    const merged = [...tags];
    for (const item of items) {
      if (!existing.has(item.toLowerCase())) {
        merged.push(item);
        existing.add(item.toLowerCase());
      }
    }
    onChange(merged);
    setDraft("");
  }

  return (
    <div>
      <span className="block text-xs font-semibold text-slate-700">{label}</span>
      <div className="mt-1.5 rounded-xl border border-slate-300 bg-slate-50/40 p-2.5 focus-within:border-cyan-700 focus-within:bg-white focus-within:ring-2 focus-within:ring-cyan-600/20">
        {tags.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-800 shadow-2xs"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => onChange(tags.filter((item) => item !== tag))}
                  aria-label={`Remove ${tag}`}
                  className="rounded-full p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  <X size={12} aria-hidden />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            placeholder={placeholder}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === ",") {
                event.preventDefault();
                commitTag(draft);
              } else if (event.key === "Backspace" && draft === "" && tags.length > 0) {
                onChange(tags.slice(0, -1));
              }
            }}
            className="min-w-0 flex-1 bg-transparent px-1 py-1 text-base text-slate-950 placeholder:text-slate-400 focus:ring-0 focus:ring-offset-0 sm:text-sm"
          />
          <button
            type="button"
            onClick={() => commitTag(draft)}
            disabled={!draft.trim()}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-40"
          >
            <Plus size={13} aria-hidden />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
