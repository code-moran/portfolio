import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { getSiteUrl, SITE_NAME } from "@/lib/seo";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} | Systems Development Consultant`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Systems Development Consultant building reliable web, mobile, and data products for teams and organizations.",
  keywords: [
    "Titus Njiru",
    "Systems Development Consultant",
    "Full Stack Developer",
    "Next.js Developer",
    "React Developer",
    "Nairobi Software Consultant",
  ],
  authors: [{ name: SITE_NAME, url: siteUrl }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "technology",
  applicationName: SITE_NAME,
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Systems Development Consultant`,
    description:
      "Systems Development Consultant building reliable web, mobile, and data products for teams and organizations.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Systems Development Consultant`,
    description:
      "Systems Development Consultant building reliable web, mobile, and data products for teams and organizations.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} scroll-smooth`}
      data-scroll-behavior="smooth"
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var g=typeof globalThis==='object'?globalThis:window;if(!('globalThis'in window)){window.globalThis=g;}if(!Object.hasOwn){Object.hasOwn=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};}if(!Object.fromEntries){Object.fromEntries=function(it){var o={};if(it){for(var i=0,a=Array.from(it);i<a.length;i++){o[a[i][0]]=a[i][1];}}return o;};}if(!Promise.allSettled){Promise.allSettled=function(ps){return Promise.all(Array.from(ps).map(function(p){return Promise.resolve(p).then(function(v){return{status:'fulfilled',value:v};},function(r){return{status:'rejected',reason:r};});}));};}if(!Array.prototype.at){Array.prototype.at=function(n){n=Math.trunc(n)||0;if(n<0)n+=this.length;if(n<0||n>=this.length)return undefined;return this[n];};}if(!String.prototype.replaceAll){String.prototype.replaceAll=function(s,r){if(s instanceof RegExp){if(!s.global)throw new TypeError('replaceAll requires global RegExp');return this.replace(s,r);}return this.split(String(s)).join(typeof r==='function'?r:String(r));};}if(typeof g.queueMicrotask!=='function'){g.queueMicrotask=function(cb){Promise.resolve().then(cb).catch(function(e){setTimeout(function(){throw e;},0);});};}})();",
          }}
        />
      </head>
      <body className="bg-slate-50 font-sans text-slate-950 selection:bg-cyan-100 selection:text-cyan-950">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-slate-950 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
