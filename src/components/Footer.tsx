import Link from "next/link";
import { Github, Linkedin, Mail } from "lucide-react";
import type { FooterContent, ProfileContent } from "@/types/portfolio";

const portfolioLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Projects", href: "/#projects" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/#contact" },
];

const utilityLinks = [
  { label: "Utilities Hub", href: "/utilities" },
  { label: "Kenya PAYE Calculator", href: "/utilities/paye-calculator" },
  { label: "Compound Interest Calculator", href: "/utilities/compound-interest-calculator" },
  { label: "Loan & Mortgage Calculator", href: "/utilities/loan-calculator" },
  { label: "VAT & Invoice Calculator", href: "/utilities/vat-calculator" },
  { label: "Project & Rate Estimator", href: "/utilities/project-estimator" },
];

export default function Footer({ profile, footer }: { profile: ProfileContent; footer: FooterContent }) {
  return (
    <footer className="border-t border-slate-200/90 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_0.8fr_1fr_auto] md:items-start">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-950">
              <span
                aria-hidden
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 font-mono text-xs font-bold text-cyan-300"
              >
                TN
              </span>
              <span>{profile.name}</span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-600">{footer.summary}</p>
          </div>

          <nav aria-label="Footer portfolio navigation">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Portfolio</p>
            <ul className="mt-3 space-y-2.5 text-sm">
              {portfolioLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-slate-600 transition-colors hover:text-slate-950">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer utilities navigation">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Utilities</p>
            <ul className="mt-3 space-y-2.5 text-sm">
              {utilityLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-slate-600 transition-colors hover:text-slate-950">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex gap-2">
            {[
              { icon: Github, href: profile.github, label: "GitHub" },
              { icon: Linkedin, href: profile.linkedin, label: "LinkedIn" },
              { icon: Mail, href: `mailto:${profile.email}`, label: "Email" },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                aria-label={label}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-slate-600 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-950"
              >
                <Icon size={18} aria-hidden />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>{footer.copyright}</p>
          <p className="font-mono text-slate-400">{profile.location}</p>
        </div>
      </div>
    </footer>
  );
}
