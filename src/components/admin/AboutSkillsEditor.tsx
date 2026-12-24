"use client";

import {
  ArrowDown,
  ArrowUp,
  Code,
  Copy,
  Database,
  Globe,
  Palette,
  Plus,
  Search,
  Smartphone,
  Trash2,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { AboutContent, SkillGroup } from "@/types/portfolio";
import { SectionCard, TagInput, TextAreaField, TextField } from "./AdminFields";
import { ConfirmDialog, UndoToast } from "./CrudPrimitives";

const ICON_OPTIONS: Array<{ value: SkillGroup["icon"]; label: string; icon: typeof Code }> = [
  { value: "code", label: "Code", icon: Code },
  { value: "database", label: "Backend", icon: Database },
  { value: "zap", label: "Data", icon: Zap },
  { value: "palette", label: "Design", icon: Palette },
  { value: "smartphone", label: "Mobile", icon: Smartphone },
  { value: "globe", label: "Web", icon: Globe },
];

export default function AboutSkillsEditor({
  about,
  onChange,
}: {
  about: AboutContent;
  onChange: (next: AboutContent) => void;
}) {
  const [skillQuery, setSkillQuery] = useState("");
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<{ skills: SkillGroup[]; message: string } | null>(null);

  const visibleGroups = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    return about.skills
      .map((group, index) => ({ group, index }))
      .filter(({ group }) => {
        if (!q) return true;
        return (
          group.category.toLowerCase().includes(q) ||
          group.skills.some((skill) => skill.toLowerCase().includes(q))
        );
      });
  }, [about.skills, skillQuery]);

  function updateSkillGroup(index: number, patch: Partial<SkillGroup>) {
    const next = about.skills.map((group, idx) => (idx === index ? { ...group, ...patch } : group));
    onChange({ ...about, skills: next });
  }

  function addSkillGroup() {
    const next = [
      {
        category: "New Skill Category",
        icon: "code" as const,
        skills: [],
      },
      ...about.skills,
    ];
    setUndoSnapshot({ skills: about.skills, message: "Added new skill group." });
    onChange({ ...about, skills: next });
    setSkillQuery("");
  }

  function duplicateSkillGroup(index: number) {
    const source = about.skills[index];
    if (!source) return;
    const copy: SkillGroup = {
      ...source,
      category: `${source.category} (Copy)`,
      skills: [...source.skills],
    };
    const next = [...about.skills];
    next.splice(index + 1, 0, copy);
    setUndoSnapshot({ skills: about.skills, message: `Duplicated "${source.category}".` });
    onChange({ ...about, skills: next });
  }

  function confirmDeleteGroup() {
    if (pendingDeleteIndex === null) return;
    const removed = about.skills[pendingDeleteIndex];
    setUndoSnapshot({
      skills: about.skills,
      message: `Deleted "${removed?.category ?? "skill group"}".`,
    });
    onChange({
      ...about,
      skills: about.skills.filter((_, idx) => idx !== pendingDeleteIndex),
    });
    setPendingDeleteIndex(null);
  }

  function moveSkillGroup(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= about.skills.length) return;
    const next = [...about.skills];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange({ ...about, skills: next });
  }

  return (
    <div className="space-y-6">
      <SectionCard
        title="About & Positioning"
        description="Your story, how you work, and the core services you offer."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Section kicker"
            value={about.kicker}
            onChange={(value) => onChange({ ...about, kicker: value })}
          />
          <TextField
            label="Headline"
            value={about.headline}
            onChange={(value) => onChange({ ...about, headline: value })}
          />
        </div>
        <TextAreaField
          label="Intro bio"
          rows={3}
          value={about.body}
          onChange={(value) => onChange({ ...about, body: value })}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="How I Work title"
            value={about.workTitle}
            onChange={(value) => onChange({ ...about, workTitle: value })}
          />
          <TextField
            label="Services card title"
            value={about.servicesTitle}
            onChange={(value) => onChange({ ...about, servicesTitle: value })}
          />
        </div>

        <TextAreaField
          label="How I Work paragraphs (one paragraph per line)"
          rows={4}
          value={about.workParagraphs.join("\n")}
          onChange={(value) =>
            onChange({
              ...about,
              workParagraphs: value
                .split("\n")
                .map((p) => p.trim())
                .filter(Boolean),
            })
          }
        />

        <TagInput
          label="Core Services"
          tags={about.services}
          onChange={(services) => onChange({ ...about, services })}
          placeholder="Add a service and press Enter..."
        />
      </SectionCard>

      <SectionCard
        title={`Skills & Toolkit (${about.skills.length} groups)`}
        description="Filter, reorder, pick visual icons, and manage skill tags."
        action={
          <button
            type="button"
            onClick={addSkillGroup}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-slate-800"
          >
            <Plus size={14} aria-hidden />
            New skill group
          </button>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Skills section kicker"
            value={about.skillsKicker}
            onChange={(value) => onChange({ ...about, skillsKicker: value })}
          />
          <TextField
            label="Skills section headline"
            value={about.skillsHeadline}
            onChange={(value) => onChange({ ...about, skillsHeadline: value })}
          />
        </div>

        <div className="relative">
          <Search
            size={15}
            aria-hidden
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={skillQuery}
            onChange={(event) => setSkillQuery(event.target.value)}
            placeholder="Filter skill groups or individual skills..."
            className="min-h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-cyan-700 focus:bg-white"
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {visibleGroups.map(({ group, index }) => {
            const ActiveIcon = ICON_OPTIONS.find((opt) => opt.value === group.icon)?.icon ?? Code;
            return (
              <div
                key={`${group.category}-${index}`}
                className="rounded-2xl border border-slate-200/90 bg-slate-50/40 p-4 transition-colors hover:border-slate-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-xl border border-cyan-200/80 bg-cyan-50 p-2 text-cyan-800">
                      <ActiveIcon size={16} aria-hidden />
                    </span>
                    <div>
                      <span className="font-mono text-[11px] font-semibold text-slate-500">
                        Group #{index + 1} · {group.skills.length} skills
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => duplicateSkillGroup(index)}
                      title="Duplicate group"
                      aria-label={`Duplicate ${group.category}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-800"
                    >
                      <Copy size={14} aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSkillGroup(index, -1)}
                      disabled={index === 0}
                      title="Move up"
                      aria-label="Move group up"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-800 disabled:opacity-30"
                    >
                      <ArrowUp size={14} aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSkillGroup(index, 1)}
                      disabled={index === about.skills.length - 1}
                      title="Move down"
                      aria-label="Move group down"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-800 disabled:opacity-30"
                    >
                      <ArrowDown size={14} aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteIndex(index)}
                      title="Delete group"
                      aria-label={`Delete ${group.category}`}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 size={14} aria-hidden />
                    </button>
                  </div>
                </div>

                <div className="mt-3.5 space-y-3">
                  <TextField
                    label="Category name"
                    value={group.category}
                    onChange={(value) => updateSkillGroup(index, { category: value })}
                  />

                  <div>
                    <span className="block text-xs font-semibold text-slate-700">Icon</span>
                    <div className="mt-1.5 grid grid-cols-6 gap-1.5">
                      {ICON_OPTIONS.map((opt) => {
                        const OptIcon = opt.icon;
                        const active = group.icon === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            title={opt.label}
                            aria-label={`Select ${opt.label} icon`}
                            aria-pressed={active}
                            onClick={() => updateSkillGroup(index, { icon: opt.value })}
                            className={`flex min-h-9 items-center justify-center rounded-xl border transition-all ${
                              active
                                ? "border-slate-950 bg-slate-950 text-cyan-300 shadow-2xs"
                                : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-900"
                            }`}
                          >
                            <OptIcon size={15} aria-hidden />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <TagInput
                    label="Skills"
                    tags={group.skills}
                    onChange={(skills) => updateSkillGroup(index, { skills })}
                    placeholder="Add skill (e.g. React, Python)..."
                  />
                </div>
              </div>
            );
          })}
        </div>

        {visibleGroups.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            No skill groups match &ldquo;{skillQuery}&rdquo;.
          </div>
        )}
      </SectionCard>

      <ConfirmDialog
        open={pendingDeleteIndex !== null}
        title="Delete this skill group?"
        description="This removes the group and its skills from your draft. You can undo immediately after deleting."
        confirmLabel="Delete group"
        onCancel={() => setPendingDeleteIndex(null)}
        onConfirm={confirmDeleteGroup}
      />

      <UndoToast
        message={undoSnapshot?.message ?? null}
        onUndo={
          undoSnapshot
            ? () => {
                onChange({ ...about, skills: undoSnapshot.skills });
                setUndoSnapshot(null);
              }
            : undefined
        }
        onDismiss={() => setUndoSnapshot(null)}
      />
    </div>
  );
}
