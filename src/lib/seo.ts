import type { Metadata } from "next";
import type { PortfolioContent } from "@/types/portfolio";

export const SITE_FALLBACK_URL = "https://titusnjiru.dev";
export const SITE_NAME = "Titus Njiru";
export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Titus Njiru — Systems Development Consultant",
} as const;

export function getSiteUrl(contentUrl?: string) {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || contentUrl || SITE_FALLBACK_URL;
  return raw.replace(/\/$/, "");
}

export function absoluteUrl(path = "/", contentUrl?: string) {
  const base = getSiteUrl(contentUrl);
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

type BuildPageMetadataInput = {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  keywords?: string[];
  siteName?: string;
  imageAlt?: string;
  useRouteOgImage?: boolean;
  noIndex?: boolean;
};

export function buildPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  keywords,
  siteName = SITE_NAME,
  imageAlt,
  useRouteOgImage = false,
  noIndex = false,
}: BuildPageMetadataInput): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: path,
      siteName,
      title,
      description,
      ...(useRouteOgImage
        ? {}
        : {
            images: [
              {
                ...DEFAULT_OG_IMAGE,
                alt: imageAlt ?? title,
              },
            ],
          }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(useRouteOgImage ? {} : { images: [DEFAULT_OG_IMAGE.url] }),
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
  };
}

export function buildHomeJsonLd(
  content: PortfolioContent,
  faqs?: Array<{ question: string; answer: string }>,
) {
  const baseUrl = getSiteUrl(content.site.url);
  const imageUrl = absoluteUrl(content.site.image, content.site.url);
  const locality = content.profile.location.split(",")[0]?.trim() || content.profile.location;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        url: baseUrl,
        name: content.site.name,
        description: content.site.description,
        inLanguage: "en-US",
        publisher: { "@id": `${baseUrl}/#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${baseUrl}/#profilepage`,
        url: baseUrl,
        name: content.site.title,
        description: content.site.description,
        inLanguage: "en-US",
        isPartOf: { "@id": `${baseUrl}/#website` },
        mainEntity: { "@id": `${baseUrl}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${baseUrl}/#person`,
        name: content.profile.name,
        url: baseUrl,
        image: imageUrl,
        jobTitle: content.profile.role,
        description: content.site.description,
        email: `mailto:${content.profile.email}`,
        telephone: content.profile.phone,
        knowsLanguage: ["English", "Swahili"],
        address: {
          "@type": "PostalAddress",
          addressLocality: locality,
          addressCountry: "KE",
        },
        sameAs: [content.profile.github, content.profile.linkedin],
        knowsAbout: content.about.skills.flatMap((group) => group.skills),
        hasOccupation: {
          "@type": "Occupation",
          name: content.profile.role,
          occupationLocation: {
            "@type": "City",
            name: content.profile.location,
          },
        },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${baseUrl}/#service`,
        name: `${content.profile.name} — ${content.profile.role}`,
        url: baseUrl,
        image: imageUrl,
        description: content.site.description,
        provider: { "@id": `${baseUrl}/#person` },
        address: {
          "@type": "PostalAddress",
          addressLocality: locality,
          addressCountry: "KE",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: -1.2921,
          longitude: 36.8219,
        },
        areaServed: [
          { "@type": "Country", name: "Kenya" },
          { "@type": "Place", name: "Worldwide (Remote)" },
        ],
        serviceType: content.about.services,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Systems Development Consulting Services",
          itemListElement: content.about.services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service,
            },
          })),
        },
      },
      ...(faqs && faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              "@id": `${baseUrl}/#faq`,
              mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };
}

export function buildWebApplicationJsonLd({
  name,
  description,
  path,
  category = "FinanceApplication",
  siteUrl,
  dateModified,
  featureList,
  faqs,
}: {
  name: string;
  description: string;
  path: string;
  category?: string;
  siteUrl?: string;
  dateModified?: string;
  featureList?: string[];
  faqs?: Array<{ question: string; answer: string }>;
}) {
  const baseUrl = getSiteUrl(siteUrl);
  const pageUrl = absoluteUrl(path, siteUrl);

  const webApp = {
    "@type": "WebApplication",
    "@id": `${pageUrl}#webapp`,
    name,
    description,
    url: pageUrl,
    applicationCategory: category,
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    inLanguage: "en-US",
    isAccessibleForFree: true,
    isPartOf: { "@id": `${baseUrl}/#website` },
    author: { "@id": `${baseUrl}/#person` },
    publisher: { "@id": `${baseUrl}/#person` },
    ...(dateModified ? { dateModified } : {}),
    ...(featureList && featureList.length > 0 ? { featureList } : {}),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "KES",
    },
  };

  if (!faqs || faqs.length === 0) {
    return {
      "@context": "https://schema.org",
      ...webApp,
    };
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      webApp,
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export function buildCollectionPageJsonLd({
  name,
  description,
  path,
  items,
  siteUrl,
}: {
  name: string;
  description: string;
  path: string;
  items: Array<{ name: string; description: string; path: string }>;
  siteUrl?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url: absoluteUrl(path, siteUrl),
    inLanguage: "en-US",
    hasPart: items.map((item) => ({
      "@type": "WebApplication",
      name: item.name,
      description: item.description,
      url: absoluteUrl(item.path, siteUrl),
    })),
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
  siteUrl?: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, siteUrl),
    })),
  };
}
