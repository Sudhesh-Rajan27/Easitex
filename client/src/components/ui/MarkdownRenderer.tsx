import React from "react";

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  if (!content) return null;

  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];

  let inList = false;
  let listItems: React.ReactNode[] = [];
  let listType: "ul" | "ol" = "ul";

  let inTable = false;
  let tableHeaders: string[] = [];
  let tableRows: string[][] = [];

  let inCode = false;
  let codeLines: string[] = [];

  const parseInlineStyles = (text: string): React.ReactNode[] => {
    // Regex for bold text (**bold**)
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={idx} className="font-semibold text-[var(--ink)]">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const flushList = (key: number) => {
    if (listItems.length > 0) {
      if (listType === "ul") {
        elements.push(
          <ul key={`ul-${key}`} className="list-disc pl-6 my-4 space-y-2 text-sm text-[var(--ink-mid)]">
            {listItems}
          </ul>
        );
      } else {
        elements.push(
          <ol key={`ol-${key}`} className="list-decimal pl-6 my-4 space-y-2 text-sm text-[var(--ink-mid)]">
            {listItems}
          </ol>
        );
      }
      listItems = [];
      inList = false;
    }
  };

  const flushTable = (key: number) => {
    if (tableHeaders.length > 0 || tableRows.length > 0) {
      elements.push(
        <div key={`table-wrapper-${key}`} className="overflow-x-auto my-6 border border-[var(--border-dk)] rounded-[var(--r)]">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            {tableHeaders.length > 0 && (
              <thead>
                <tr className="bg-[rgba(28,43,30,0.04)] border-b border-[var(--border-dk)] font-semibold text-[var(--ink)]">
                  {tableHeaders.map((h, i) => (
                    <th key={i} className="p-3 font-semibold">{h.trim()}</th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {tableRows.map((row, i) => (
                <tr key={i} className="border-b border-[var(--border-dk)] last:border-b-0 hover:bg-[rgba(122,158,126,0.04)]">
                  {row.map((cell, j) => (
                    <td key={j} className="p-3 text-[#5a6e5c]">{cell.trim()}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableHeaders = [];
      tableRows = [];
      inTable = false;
    }
  };

  const flushCode = (key: number) => {
    if (codeLines.length > 0) {
      elements.push(
        <pre key={`code-${key}`} className="bg-[var(--ink)] text-[var(--parchment)] p-4 rounded-[var(--r)] overflow-x-auto font-mono text-xs my-4 border border-[var(--border)]">
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      codeLines = [];
      inCode = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // ── 1. Code block handling ──────────────────────
    if (trimmed.startsWith("```")) {
      if (inCode) {
        flushCode(i);
      } else {
        // Flush active structures first
        flushList(i);
        flushTable(i);
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    // ── 2. Table handling ───────────────────────────
    if (trimmed.startsWith("|")) {
      flushList(i);
      const cells = trimmed.split("|").slice(1, -1); // skip outer empty bounds

      // Check if it's separator line (e.g. |---|---|)
      const isSeparator = cells.every(c => c.trim().match(/^-+$/));
      if (isSeparator) {
        continue;
      }

      if (!inTable) {
        inTable = true;
        tableHeaders = cells;
      } else {
        tableRows.push(cells);
      }
      continue;
    } else if (inTable) {
      flushTable(i);
    }

    // ── 3. List handling ────────────────────────────
    const ulMatch = line.match(/^(\s*)[-*]\s(.*)/);
    const olMatch = line.match(/^(\s*)\d+\.\s(.*)/);

    if (ulMatch) {
      if (!inList || listType !== "ul") {
        flushList(i);
        inList = true;
        listType = "ul";
      }

      const itemContent = ulMatch[2];
      // Support checkbox elements (checklists)
      const isChecklist = itemContent.startsWith("[ ]") || itemContent.startsWith("[x]");
      if (isChecklist) {
        const checked = itemContent.startsWith("[x]");
        const text = itemContent.slice(3).trim();
        listItems.push(
          <li key={i} className="list-none flex items-start gap-2 text-[var(--ink-mid)] my-1">
            <input
              type="checkbox"
              checked={checked}
              readOnly
              className="mt-1 accent-[var(--sage)] rounded border-[var(--border-dk)] cursor-default"
            />
            <span>{parseInlineStyles(text)}</span>
          </li>
        );
      } else {
        listItems.push(
          <li key={i} className="my-1">
            {parseInlineStyles(itemContent)}
          </li>
        );
      }
      continue;
    } else if (olMatch) {
      if (!inList || listType !== "ol") {
        flushList(i);
        inList = true;
        listType = "ol";
      }
      listItems.push(
        <li key={i} className="my-1">
          {parseInlineStyles(olMatch[2])}
        </li>
      );
      continue;
    } else if (inList && trimmed === "") {
      // Empty line closes a list block
      flushList(i);
      continue;
    }

    // ── 4. General Block Elements ───────────────────
    if (trimmed === "") {
      continue;
    }

    // Headings
    if (trimmed.startsWith("# ")) {
      flushList(i);
      elements.push(
        <h1 key={i} className="font-serif-display text-2xl md:text-3xl lg:text-4xl text-[var(--ink)] mt-8 mb-4 border-b border-[var(--border-dk)] pb-2">
          {trimmed.slice(2)}
        </h1>
      );
    } else if (trimmed.startsWith("## ")) {
      flushList(i);
      elements.push(
        <h2 key={i} className="font-serif-display text-xl md:text-2xl text-[var(--ink)] mt-6 mb-3">
          {trimmed.slice(3)}
        </h2>
      );
    } else if (trimmed.startsWith("### ")) {
      flushList(i);
      elements.push(
        <h3 key={i} className="font-serif-display text-lg md:text-xl text-[var(--ink)] mt-5 mb-2">
          {trimmed.slice(4)}
        </h3>
      );
    } else {
      // General paragraph
      flushList(i);
      elements.push(
        <p key={i} className="text-sm md:text-base text-[var(--ink-mid)] leading-relaxed my-4">
          {parseInlineStyles(trimmed)}
        </p>
      );
    }
  }

  // Flush remaining elements
  flushList(lines.length);
  flushTable(lines.length);
  flushCode(lines.length);

  return <div className="prose max-w-none">{elements}</div>;
};
