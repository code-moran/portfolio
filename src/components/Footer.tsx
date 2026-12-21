import Link from "next/link";
import { Github, Linkedin, Mail } from "lucide-react";
import type { FooterContent, ProfileContent } from "@/types/portfolio";

const portfolioLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Projects", href: "/#projects" },
  { label: "Contact", href: "/#contact" },
];

const utilityLinks = [
  { label: "Utilities Hub", href: "/utilities" },
  { label: "Kenya PAYE Calculator", href: "/utilities/paye-calculator" },
  { label: "Compound Interest Calculator", href: "/utilities/compound-interest-calculator" },
];

export default function Footer({ profile, footer }: { profile: ProfileContent; footer: FooterContent }) {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[1.4fr_0.8fr_1fr_auto] md:items-start">
          <div>
            <p className="text-lg font-semibold text-slate-950">{profile.name}</p>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">{footer.summary}</p>
          </div>

          <nav aria-label="Footer portfolio navigation">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Portfolio</p>
            <ul className="mt-3 space-y-2 text-sm">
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
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Utilities</p>
            <ul className="mt-3 space-y-2 text-sm">
              {utilityLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-slate-600 transition-colors hover:text-slate-950">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex gap-3">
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
                className="rounded-md border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-950"
              >
                <Icon size={18} aria-hidden />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-sm text-slate-500">{footer.copyright}</div>
      </div>
    </footer>
  );
}
