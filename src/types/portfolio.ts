export type SiteContent = {
  name: string;
  title: string;
  description: string;
  url: string;
  image: string;
  keywords: string[];
};

export type ProfileContent = {
  name: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
};

export type HeroStat = {
  value: string;
  label: string;
};

export type HeroContent = {
  kicker: string;
  headline: string;
  body: string;
  primaryCta: string;
  secondaryCta: string;
  image: string;
  imageAlt: string;
  stats: HeroStat[];
};

export type SkillGroup = {
  category: string;
  icon: "code" | "database" | "globe" | "palette" | "smartphone" | "zap";
  skills: string[];
};

export type AboutContent = {
  kicker: string;
  headline: string;
  body: string;
  workTitle: string;
  workParagraphs: string[];
  servicesTitle: string;
  services: string[];
  skillsKicker: string;
  skillsHeadline: string;
  skills: SkillGroup[];
};

export type ProjectsSectionContent = {
  kicker: string;
  headline: string;
  body: string;
};

export type ProjectContent = {
  id: number;
  slug?: string;
  title: string;
  description: string;
  image?: string;
  technologies: string[];
  category: string;
  date: string;
  github: string;
  live: string;
  featured: boolean;
  role?: string;
  client?: string;
  duration?: string;
  challenge?: string;
  solution?: string;
  impact?: string[];
};

export type ContactContent = {
  kicker: string;
  headline: string;
  body: string;
};

export type FooterContent = {
  summary: string;
  copyright: string;
};

export type BlogBlock =
  | { id: string; type: "paragraph"; text: string }
  | { id: string; type: "heading"; text: string }
  | { id: string; type: "subheading"; text: string }
  | { id: string; type: "quote"; text: string; attribution?: string }
  | { id: string; type: "code"; language: string; code: string }
  | { id: string; type: "list"; ordered?: boolean; items: string[] }
  | { id: string; type: "image"; url: string; caption?: string }
  | { id: string; type: "divider" };

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  coverImage?: string;
  category: string;
  tags: string[];
  status: "draft" | "published";
  publishedAt: string;
  updatedAt: string;
  blocks: BlogBlock[];
};

export type PortfolioContent = {
  site: SiteContent;
  profile: ProfileContent;
  hero: HeroContent;
  about: AboutContent;
  projectsSection: ProjectsSectionContent;
  projects: ProjectContent[];
  posts?: BlogPost[];
  contact: ContactContent;
  footer: FooterContent;
};
