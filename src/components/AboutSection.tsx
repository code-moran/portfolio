import { Building2, CheckCircle2, Code, Database, Globe, Palette, Smartphone, Zap } from "lucide-react";
import type { AboutContent, SkillGroup } from "@/types/portfolio";

const INDUSTRIES_SERVED = [
  "Fintech & Payroll",
  "E-Commerce & Retail",
  "SaaS & Internal Operations",
  "Real Estate & Marketplaces",
  "Health & Wellness",
  "Data & Business Intelligence",
];

const iconMap: Record<SkillGroup["icon"], typeof Code> = {
  code: Code,
  database: Database,
  globe: Globe,
  palette: Palette,
  smartphone: Smartphone,
  zap: Zap,
};

export default function AboutSection({ about }: { about: AboutContent }) {
  return (
    <section id="about" className="section-padding bg-slate-50">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="section-kicker">{about.kicker}</p>
          <h2 className="section-title">{about.headline}</h2>
          <p className="section-copy">{about.body}</p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="panel p-6 sm:p-8">
            <h3 className="text-xl font-bold tracking-tight text-slate-950">{about.workTitle}</h3>
            <div className="mt-5 space-y-4 text-base leading-7 text-slate-600">
              {about.workParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="panel p-6 sm:p-8">
            <h3 className="text-xl font-bold tracking-tight text-slate-950">{about.servicesTitle}</h3>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {about.services.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-800 transition-colors hover:border-cyan-200 hover:bg-cyan-50/40"
                >
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-cyan-700" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="panel mt-6 p-5 sm:p-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="rounded-xl border border-cyan-200/80 bg-cyan-50 p-2 text-cyan-800">
                <Building2 size={17} aria-hidden />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-950">Industries &amp; Delivery Track Record</h3>
                <p className="text-xs text-slate-500">
                  50+ web, mobile, and data engagements delivered across 20+ teams in Kenya and remotely worldwide.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {INDUSTRIES_SERVED.map((industry) => (
                <span key={industry} className="pill">
                  {industry}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 lg:mt-16">
          <div className="max-w-3xl">
            <p className="section-kicker">{about.skillsKicker}</p>
            <h2 className="section-title">{about.skillsHeadline}</h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {about.skills.map((skillGroup) => {
              const Icon = iconMap[skillGroup.icon] ?? Code;

              return (
                <div key={skillGroup.category} className="panel-interactive p-6">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl border border-cyan-200/80 bg-cyan-50/70 p-2.5 text-cyan-800">
                      <Icon size={20} aria-hidden />
                    </div>
                    <h3 className="text-base font-bold tracking-tight text-slate-950">{skillGroup.category}</h3>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {skillGroup.skills.map((skill) => (
                      <span key={skill} className="pill">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
