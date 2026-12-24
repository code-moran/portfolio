"use client";

import { useEffect, useRef } from "react";

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function markdownToHtml(markdown: string): string {
  if (!markdown) return "";

  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = markdown.split(tokenRegex);

  return parts
    .map((part) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return `<strong class="font-semibold text-slate-950">${escapeHtml(part.slice(2, -2))}</strong>`;
      }
      if (part.startsWith("*") && part.endsWith("*") && !part.startsWith("**")) {
        return `<em class="italic">${escapeHtml(part.slice(1, -1))}</em>`;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return `<code class="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] text-slate-900">${escapeHtml(part.slice(1, -1))}</code>`;
      }
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        return `<a href="${escapeHtml(href)}" class="font-medium text-cyan-700 underline decoration-cyan-300 underline-offset-4">${escapeHtml(label)}</a>`;
      }
      return escapeHtml(part).replace(/\n/g, "<br>");
    })
    .join("");
}

export function htmlToMarkdown(root: HTMLElement): string {
  function serializeNode(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent ?? "";
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return "";
    }

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const inner = Array.from(el.childNodes).map(serializeNode).join("");

    if (tag === "br") return "\n";
    if (tag === "strong" || tag === "b") return inner ? `**${inner}**` : "";
    if (tag === "em" || tag === "i") return inner ? `*${inner}*` : "";
    if (tag === "code") return inner ? `\`${inner}\`` : "";
    if (tag === "a") {
      const href = el.getAttribute("href") ?? "";
      return inner && href ? `[${inner}](${href})` : inner;
    }
    if (tag === "div" || tag === "p") {
      return inner ? `\n${inner}` : "";
    }
    return inner;
  }

  return Array.from(root.childNodes)
    .map(serializeNode)
    .join("")
    .replace(/^\n/, "")
    .replace(/\u00a0/g, " ");
}

export function applyLiveFormatToSelection(
  format: "bold" | "italic" | "code" | "link",
  url?: string,
): HTMLElement | null {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
    return null;
  }

  const range = selection.getRangeAt(0);
  const containerNode = range.commonAncestorContainer;
  const startEl = containerNode.nodeType === Node.ELEMENT_NODE ? (containerNode as HTMLElement) : containerNode.parentElement;
  const editableRoot = startEl?.closest<HTMLElement>("[data-rich-editable='true']") ?? null;
  if (!editableRoot) return null;

  if (format === "bold") {
    document.execCommand("bold");
  } else if (format === "italic") {
    document.execCommand("italic");
  } else if (format === "code") {
    const existingCode = startEl?.closest("code");
    if (existingCode && editableRoot.contains(existingCode)) {
      const textNode = document.createTextNode(existingCode.textContent ?? "");
      existingCode.replaceWith(textNode);
    } else {
      const text = range.toString();
      const codeEl = document.createElement("code");
      codeEl.className = "rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] text-slate-900";
      codeEl.textContent = text;
      range.deleteContents();
      range.insertNode(codeEl);
      selection.removeAllRanges();
    }
  } else if (format === "link" && url?.trim()) {
    const text = range.toString();
    const anchor = document.createElement("a");
    anchor.href = url.trim();
    anchor.className = "font-medium text-cyan-700 underline decoration-cyan-300 underline-offset-4";
    anchor.textContent = text;
    range.deleteContents();
    range.insertNode(anchor);
    selection.removeAllRanges();
  }

  return editableRoot;
}

export default function RichEditable({
  value,
  placeholder,
  dataBlockInput,
  className,
  onChange,
  onKeyDown,
}: {
  value: string;
  placeholder: string;
  dataBlockInput?: string;
  className: string;
  onChange: (nextMarkdown: string) => void;
  onKeyDown?: (event: React.KeyboardEvent<HTMLDivElement>) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (htmlToMarkdown(el) !== value) {
      el.innerHTML = markdownToHtml(value);
    }
  }, [value]);

  const isEmpty = value.trim() === "";

  return (
    <div className="relative min-w-0 flex-1">
      {isEmpty && (
        <span
          aria-hidden
          className={`pointer-events-none absolute inset-0 select-none text-slate-300 ${className}`}
        >
          {placeholder}
        </span>
      )}
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={placeholder}
        data-rich-editable="true"
        data-block-input={dataBlockInput}
        onInput={(event) => {
          const next = htmlToMarkdown(event.currentTarget);
          onChange(next);
        }}
        onPaste={(event) => {
          event.preventDefault();
          const plain = event.clipboardData.getData("text/plain");
          document.execCommand("insertText", false, plain);
        }}
        onKeyDown={(event) => {
          if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "b") {
            event.preventDefault();
            document.execCommand("bold");
            onChange(htmlToMarkdown(event.currentTarget));
            return;
          }
          if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "i") {
            event.preventDefault();
            document.execCommand("italic");
            onChange(htmlToMarkdown(event.currentTarget));
            return;
          }
          onKeyDown?.(event);
        }}
        className={`relative min-h-[1.75em] whitespace-pre-wrap break-words outline-none focus:ring-0 focus:ring-offset-0 ${className}`}
      />
    </div>
  );
}
