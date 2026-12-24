import type { BlogBlock, BlogPost } from "@/types/portfolio";

export function slugifyBlogTitle(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getPublishedPosts(posts?: BlogPost[]) {
  return (posts ?? [])
    .filter((post) => post.status === "published")
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

export function findPostBySlug(posts: BlogPost[] | undefined, slug: string) {
  const normalized = slug.toLowerCase().trim();
  return (posts ?? []).find((post) => post.slug.toLowerCase() === normalized) ?? null;
}

export function countPostWords(blocks: BlogBlock[]) {
  let words = 0;
  for (const block of blocks) {
    if (block.type === "paragraph" || block.type === "heading" || block.type === "subheading" || block.type === "quote") {
      words += block.text.trim().split(/\s+/).filter(Boolean).length;
    } else if (block.type === "list") {
      for (const item of block.items) {
        words += item.trim().split(/\s+/).filter(Boolean).length;
      }
    } else if (block.type === "code") {
      words += block.code.trim().split(/\s+/).filter(Boolean).length;
    }
  }
  return words;
}

export function estimateReadingTimeMinutes(blocks: BlogBlock[]) {
  const words = countPostWords(blocks);
  return Math.max(1, Math.ceil(words / 220));
}

export function formatPostDate(isoDate: string) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function createBlockId() {
  return `blk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export const STARTER_BLOG_POSTS: BlogPost[] = [
  {
    id: "post_kenya_paye_2026",
    slug: "understanding-kenya-paye-nssf-year-4-and-shif-2026",
    title: "Understanding Kenya PAYE, NSSF Year 4, and SHIF in 2026",
    subtitle: "A practical breakdown of how modern Kenyan payslips are calculated after the Tax Laws (Amendment) Act, 2024.",
    excerpt:
      "A clear, practical guide to Kenya's 2026 monthly PAYE bands, NSSF Year 4 Tier I & II limits, SHIF (2.75%), Affordable Housing Levy, and consultancy withholding tax.",
    coverImage: "/workspace.jpg",
    category: "Kenya Finance",
    tags: ["Kenya PAYE", "NSSF", "SHIF", "Payroll"],
    status: "published",
    publishedAt: "2026-12-20T09:00:00.000Z",
    updatedAt: "2026-12-21T09:00:00.000Z",
    blocks: [
      {
        id: "b1",
        type: "paragraph",
        text: "Payroll calculations in Kenya changed significantly after the **Tax Laws (Amendment) Act, 2024** and the **NSSF Act 2013 Year 4** rollout in February 2026. If you are negotiating a salary, running payroll, or invoicing as a consultant, knowing the exact order of deductions makes a big difference.",
      },
      {
        id: "b2",
        type: "heading",
        text: "What counts as an allowable pre-tax deduction?",
      },
      {
        id: "b3",
        type: "paragraph",
        text: "Before progressive PAYE bands (10% to 35%) are applied, statutory deductions now reduce your taxable income directly rather than acting as small tax reliefs:",
      },
      {
        id: "b4",
        type: "list",
        items: [
          "NSSF Year 4: 6% of pensionable pay (Tier I up to KSh 9,000; Tier II up to KSh 108,000 — max KSh 6,480/month).",
          "SHIF: 2.75% of gross monthly salary (minimum KSh 300, no upper cap).",
          "Affordable Housing Levy: 1.5% employee deduction, matched by 1.5% from the employer.",
          "Pension contributions (up to KSh 30,000/mo), Mortgage interest (up to KSh 30,000/mo), and PRMF (up to KSh 15,000/mo).",
        ],
      },
      {
        id: "b5",
        type: "quote",
        text: "Always distinguish between fixed-term contract payroll (standard PAYE) and independent consultancy invoices (5% resident withholding tax on fees of KSh 24,000 or more).",
        attribution: "Kenya Payroll Engineering Notes",
      },
      {
        id: "b6",
        type: "paragraph",
        text: "You can test your own gross salary, contract offer, or consultancy invoice interactively using the [Kenya PAYE & Consultancy Tax Calculator](/utilities/paye-calculator).",
      },
    ],
  },
  {
    id: "post_maintainable_systems",
    slug: "designing-maintainable-web-systems-for-growing-teams",
    title: "Designing Maintainable Web Systems for Growing Teams",
    subtitle: "Why clarity in data modeling, caching, and deployment pipelines beats chasing hype.",
    excerpt:
      "Lessons from delivering 50+ web, mobile, and data projects: how to structure full-stack applications so teams can ship confidently years after launch.",
    category: "Engineering",
    tags: ["Architecture", "Next.js", "TypeScript", "Systems Design"],
    status: "published",
    publishedAt: "2026-12-12T09:00:00.000Z",
    updatedAt: "2026-12-12T09:00:00.000Z",
    blocks: [
      {
        id: "m1",
        type: "paragraph",
        text: "Most software projects do not fail in week one. They slow down six months after launch when requirements evolve, original engineers move on, and nobody is quite sure which side effect a small change might trigger.",
      },
      {
        id: "m2",
        type: "heading",
        text: "Start with clean domain boundaries",
      },
      {
        id: "m3",
        type: "paragraph",
        text: "Before reaching for microservices or complex state managers, invest in a clear relational schema, strict TypeScript types, and small server-first modules. A well-structured modular monolith in **Next.js + PostgreSQL** handles far more scale than most teams ever need.",
      },
      {
        id: "m4",
        type: "code",
        language: "typescript",
        code: `export async function getPortfolioContent() {\n  "use cache";\n  cacheTag("portfolio-content");\n  cacheLife("hours");\n  return loadFromDbOrFallback();\n}`,
      },
      {
        id: "m5",
        type: "divider",
      },
      {
        id: "m6",
        type: "paragraph",
        text: "Good architecture is quiet: it makes everyday features easy to build, performance predictable, and onboarding fast.",
      },
    ],
  },
];
