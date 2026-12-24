import { ChevronDown } from "lucide-react";

export const CONSULTING_FAQS: Array<{ question: string; answer: string }> = [
  {
    question: "How does your software development consulting process work?",
    answer:
      "Every engagement starts with a short discovery and scoping phase to clarify business goals, user workflows, and technical constraints. From there, I deliver an architecture plan and milestones, build in iterative weekly demos, and hand over documented, tested code with deployment support.",
  },
  {
    question: "What are typical project timelines?",
    answer:
      "Focused MVPs, internal dashboards, and technical audits typically take 2 to 6 weeks. Full-stack web platforms, mobile applications, and multi-system integrations generally run 8 to 16 weeks depending on scope, integrations, and team size.",
  },
  {
    question: "How do you choose the right tech stack for a project?",
    answer:
      "I optimize for long-term maintainability and your team's hiring/operating reality rather than hype. For modern web platforms I commonly use Next.js, React, TypeScript, Node.js, and PostgreSQL; for enterprise backends or data pipelines I also work with Spring Boot, Python/Django, Laravel, and React Native for cross-platform mobile apps.",
  },
  {
    question: "Do you work with clients outside Nairobi and Kenya?",
    answer:
      "Yes. While I am based in Nairobi, Kenya and available for in-person collaboration locally, I regularly partner with remote teams across Africa, Europe, the UK, and North America using async updates, Git workflows, and overlapping time-zone check-ins (EAT / UTC+3).",
  },
  {
    question: "What engagement models do you offer?",
    answer:
      "I work on fixed-scope project builds (clear deliverables and milestones), monthly advisory/retainer engagements for ongoing product engineering and architecture reviews, and embedded full-stack consulting alongside internal teams.",
  },
];

export default function FaqSection() {
  return (
    <section id="faq" className="section-padding border-t border-slate-200/80 bg-white">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="section-kicker">FAQ</p>
          <h2 className="section-title">Common questions about working together.</h2>
          <p className="section-copy">
            Straight answers on process, timelines, technology choices, and collaborating locally in Kenya or remotely
            worldwide.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {CONSULTING_FAQS.map((faq) => (
            <details
              key={faq.question}
              open
              className="panel group p-5 open:border-slate-300/90"
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm font-bold text-slate-950 sm:text-base">
                <span>{faq.question}</span>
                <ChevronDown
                  size={18}
                  aria-hidden
                  className="mt-0.5 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <p className="mt-3 text-sm leading-6 text-slate-600">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
