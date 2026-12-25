import { CONSULTING_FAQS } from "@/components/FaqSection";
import { getPublishedPosts, STARTER_BLOG_POSTS } from "@/lib/blog";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { getProjectSlug } from "@/lib/projects";
import { absoluteUrl, getSiteUrl } from "@/lib/seo";

export async function GET() {
  const content = await getPortfolioContent();
  const baseUrl = getSiteUrl(content.site.url);
  const publishedPosts = getPublishedPosts(content.posts ?? STARTER_BLOG_POSTS);

  const lines = [
    `# ${content.profile.name} — ${content.profile.role}`,
    "",
    `> ${content.site.description}`,
    "",
    `- Website: ${baseUrl}`,
    `- Location: ${content.profile.location}`,
    `- GitHub: ${content.profile.github}`,
    `- LinkedIn: ${content.profile.linkedin}`,
    `- Contact: ${content.profile.email}`,
    "",
    "## Core Services",
    ...content.about.services.map((service) => `- ${service}`),
    "",
    "## Technical Expertise",
    ...content.about.skills.map((group) => `- **${group.category}**: ${group.skills.join(", ")}`),
    "",
    "## Pages & Free Utilities",
    `- [Home & Portfolio](${absoluteUrl("/", content.site.url)}): Overview of Titus Njiru's systems development consulting, skills, selected projects, and contact details.`,
    `- [Blog](${absoluteUrl("/blog", content.site.url)}): Practical essays and technical guides on software systems, architecture, and Kenya finance.`,
    `- [Utilities Hub](${absoluteUrl("/utilities", content.site.url)}): Free interactive calculators for Kenya payroll, taxation, and personal finance planning.`,
    `- [Kenya PAYE & Consultancy Tax Calculator](${absoluteUrl("/utilities/paye-calculator", content.site.url)}): Calculates 2026 Kenya monthly net pay for permanent staff, fixed-term contracts, part-time/secondary jobs (30%/35% without duplicate personal relief), and consultancy invoices (5% resident WHT for fees >= KSh 24,000/month; 20% non-resident final WHT). Incorporates KRA PAYE bands (10%–35%), Personal Relief (KSh 2,400/mo), NSSF Year 4 (effective Feb 2026: 6% Tier I up to KSh 9,000, Tier II up to KSh 108,000, max KSh 6,480), SHIF (2.75%, min KSh 300), Affordable Housing Levy (1.5%), Pension & Mortgage deductions (up to KSh 30,000/mo each), PRMF (up to KSh 15,000/mo), Insurance Relief (15%, max KSh 5,000/mo), and PWD exemption (first KSh 150,000/mo).`,
    `- [Compound Interest & Inflation Calculator](${absoluteUrl("/utilities/compound-interest-calculator", content.site.url)}): Projects nominal and inflation-adjusted (real purchasing power) investment growth in KES with recurring monthly contributions, Kenya MMF/SACCO/IFB/Index presets, withholding tax, fees, goal mode, and CSV export.`,
    `- [Kenya Loan & Mortgage Calculator](${absoluteUrl("/utilities/loan-calculator", content.site.url)}): Compares reducing balance vs. flat-rate monthly loan repayments in KES, models extra monthly payment savings, and exports full amortization schedules.`,
    `- [Kenya VAT & Invoice Calculator](${absoluteUrl("/utilities/vat-calculator", content.site.url)}): Adds or extracts 16% Kenya VAT, calculates 2% Withholding VAT (WHVAT) and 5% resident consultancy WHT, and formats copy-ready invoice totals.`,
    `- [Software Project & Rate Estimator](${absoluteUrl("/utilities/project-estimator", content.site.url)}): Builds phase-by-phase software consulting quotes in KES or USD with contingency buffer and optional 16% VAT, plus a reverse freelance day-rate calculator.`,
    "",
    "## Selected Project Case Studies",
    ...content.projects.map(
      (project) =>
        `- [${project.title}](${absoluteUrl(`/projects/${getProjectSlug(project)}`, content.site.url)}) (${project.category}, ${project.date}): ${project.description}`,
    ),
    "",
    "## Published Blog Articles",
    ...publishedPosts.map(
      (post) =>
        `- [${post.title}](${absoluteUrl(`/blog/${post.slug}`, content.site.url)}) (${post.category}): ${post.excerpt || post.subtitle}`,
    ),
    "",
    "## Consulting FAQs",
    ...CONSULTING_FAQS.flatMap((faq) => [`### ${faq.question}`, faq.answer, ""]),
    "## Machine-Readable Endpoints",
    `- Sitemap: ${absoluteUrl("/sitemap.xml", content.site.url)}`,
    `- Robots: ${absoluteUrl("/robots.txt", content.site.url)}`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
