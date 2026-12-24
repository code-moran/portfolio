import Link from "next/link";
import { getCloudinarySrcSet, getOptimizedImageUrl } from "@/lib/cloudinary";
import type { BlogBlock } from "@/types/portfolio";

/**
 * Renders lightweight inline formatting: **bold**, *italic*, `code`, and [label](url).
 */
function renderInline(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-slate-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] text-slate-900"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      const isExternal = href.startsWith("http://") || href.startsWith("https://");
      if (isExternal) {
        return (
          <a
            key={idx}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-cyan-700 underline decoration-cyan-300 underline-offset-4 transition-colors hover:text-cyan-900"
          >
            {label}
          </a>
        );
      }
      return (
        <Link
          key={idx}
          href={href}
          className="font-medium text-cyan-700 underline decoration-cyan-300 underline-offset-4 transition-colors hover:text-cyan-900"
        >
          {label}
        </Link>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function BlogBlockRenderer({ blocks }: { blocks: BlogBlock[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((block) => {
        switch (block.type) {
          case "heading":
            return (
              <h2
                key={block.id}
                className="pt-4 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
              >
                {block.text}
              </h2>
            );

          case "subheading":
            return (
              <h3 key={block.id} className="pt-2 text-xl font-bold tracking-tight text-slate-900">
                {block.text}
              </h3>
            );

          case "paragraph":
            if (!block.text.trim()) return null;
            return (
              <p key={block.id} className="text-base leading-8 text-slate-700 sm:text-[1.125rem] sm:leading-[1.85]">
                {renderInline(block.text)}
              </p>
            );

          case "quote":
            return (
              <figure key={block.id} className="my-6 border-l-4 border-cyan-600 bg-slate-50/80 py-4 pl-5 pr-4 rounded-r-xl">
                <blockquote className="text-lg italic leading-8 text-slate-800 sm:text-xl">
                  &ldquo;{block.text}&rdquo;
                </blockquote>
                {block.attribution && (
                  <figcaption className="mt-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-500">
                    — {block.attribution}
                  </figcaption>
                )}
              </figure>
            );

          case "code":
            return (
              <div key={block.id} className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
                {block.language && (
                  <div className="border-b border-slate-800 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    {block.language}
                  </div>
                )}
                <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-slate-100 sm:text-sm">
                  <code>{block.code}</code>
                </pre>
              </div>
            );

          case "list": {
            const validItems = block.items.filter((item) => item.trim());
            if (validItems.length === 0) return null;
            if (block.ordered) {
              return (
                <ol
                  key={block.id}
                  className="list-decimal space-y-2.5 pl-6 text-base leading-7 text-slate-700 sm:text-[1.0625rem]"
                >
                  {validItems.map((item, idx) => (
                    <li key={idx}>{renderInline(item)}</li>
                  ))}
                </ol>
              );
            }
            return (
              <ul
                key={block.id}
                className="list-disc space-y-2.5 pl-6 text-base leading-7 text-slate-700 sm:text-[1.0625rem]"
              >
                {validItems.map((item, idx) => (
                  <li key={idx}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          }

          case "image":
            if (!block.url.trim()) return null;
            return (
              <figure key={block.id} className="my-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getOptimizedImageUrl(block.url, { width: 1200 })}
                  srcSet={getCloudinarySrcSet(block.url, [480, 768, 1080, 1440])}
                  sizes="(max-width: 768px) 100vw, 768px"
                  alt={block.caption || "Article illustration"}
                  loading="lazy"
                  decoding="async"
                  className="max-h-[480px] w-full object-cover"
                />
                {block.caption && (
                  <figcaption className="border-t border-slate-200 bg-white px-4 py-2.5 text-center text-xs text-slate-500">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );

          case "divider":
            return (
              <div key={block.id} aria-hidden className="flex items-center justify-center gap-3 py-4 text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
