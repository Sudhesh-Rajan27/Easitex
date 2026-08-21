import React from "react";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  className = "",
}) => {
  if (!content) return null;

  // Render markdown blocks
  const blocks = parseMarkdownBlocks(content);

  return (
    <div className={`space-y-3 text-sm text-[var(--ink)] leading-relaxed ${className}`}>
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "h1":
            return (
              <h1
                key={idx}
                className="font-serif-display text-xl text-[var(--ink)] font-bold mt-4 mb-2 border-b border-[var(--border-dk)] pb-1"
              >
                {renderInline(block.content)}
              </h1>
            );
          case "h2":
            return (
              <h2
                key={idx}
                className="font-serif-display text-lg text-[var(--ink)] font-semibold mt-3 mb-1.5"
              >
                {renderInline(block.content)}
              </h2>
            );
          case "h3":
            return (
              <h3
                key={idx}
                className="font-sans-ui text-base font-semibold text-[var(--ink)] mt-2.5 mb-1"
              >
                {renderInline(block.content)}
              </h3>
            );
          case "bullet_list":
            return (
              <ul key={idx} className="list-disc list-inside space-y-1.5 my-2 pl-2">
                {block.items.map((item, i) => (
                  <li key={i} className="text-[#3a4d3d]">
                    {renderInline(item)}
                  </li>
                ))}
              </ul>
            );
          case "numbered_list":
            return (
              <ol key={idx} className="list-decimal list-inside space-y-1.5 my-2 pl-2">
                {block.items.map((item, i) => (
                  <li key={i} className="text-[#3a4d3d]">
                    {renderInline(item)}
                  </li>
                ))}
              </ol>
            );
          case "code_block":
            return (
              <div
                key={idx}
                className="my-3 p-3 bg-[#1C2B1E] text-emerald-300 font-mono text-xs rounded-[var(--r)] overflow-x-auto shadow-inner border border-emerald-950"
              >
                <pre>{block.content}</pre>
              </div>
            );
          case "table":
            return (
              <div
                key={idx}
                className="my-3 overflow-x-auto border border-[var(--border-dk)] rounded-[var(--r)] shadow-xs"
              >
                <table className="min-w-full divide-y divide-[var(--border-dk)] text-xs">
                  <thead className="bg-[#f2eee5]">
                    <tr>
                      {block.headers.map((h, i) => (
                        <th
                          key={i}
                          className="px-3 py-2 text-left font-semibold text-[var(--ink)]"
                        >
                          {renderInline(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-dk)] bg-white">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[var(--cream)] transition-colors">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3 py-2 text-[#3a4d3d]">
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "paragraph":
          default:
            return (
              <p key={idx} className="text-[#2b3a2d] leading-relaxed">
                {renderInline(block.content)}
              </p>
            );
        }
      })}
    </div>
  );
};

// ── Markdown Block Parser ───────────────────────────────────────────────────

type Block =
  | { type: "h1" | "h2" | "h3" | "paragraph"; content: string }
  | { type: "bullet_list"; items: string[] }
  | { type: "numbered_list"; items: string[] }
  | { type: "code_block"; content: string }
  | { type: "table"; headers: string[]; rows: string[][] };

function parseMarkdownBlocks(text: string): Block[] {
  const lines = text.split("\n");
  const blocks: Block[] = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // Code block
    if (line.trim().startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push({ type: "code_block", content: codeLines.join("\n") });
      i++;
      continue;
    }

    // Headers
    if (line.startsWith("# ")) {
      blocks.push({ type: "h1", content: line.slice(2).trim() });
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push({ type: "h2", content: line.slice(3).trim() });
      i++;
      continue;
    }
    if (line.startsWith("### ")) {
      blocks.push({ type: "h3", content: line.slice(4).trim() });
      i++;
      continue;
    }

    // Table detection: line contains |
    if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
      const tableLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim().startsWith("|") &&
        lines[i].trim().endsWith("|")
      ) {
        tableLines.push(lines[i].trim());
        i++;
      }
      if (tableLines.length >= 2) {
        const headers = tableLines[0]
          .split("|")
          .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1)
          .map((s) => s.trim());

        // line 1 might be divider |---|---|
        const bodyLines = tableLines.slice(1).filter((l) => !l.includes("---"));
        const rows = bodyLines.map((rowStr) =>
          rowStr
            .split("|")
            .filter((_, idx, arr) => idx > 0 && idx < arr.length - 1)
            .map((s) => s.trim())
        );

        blocks.push({ type: "table", headers, rows });
        continue;
      }
    }

    // Bullet List
    if (line.trim().match(/^[-*•]\s+/)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().match(/^[-*•]\s+/)) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i++;
      }
      blocks.push({ type: "bullet_list", items });
      continue;
    }

    // Numbered List
    if (line.trim().match(/^\d+\.\s+/)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().match(/^\d+\.\s+/)) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "numbered_list", items });
      continue;
    }

    // Empty lines
    if (!line.trim()) {
      i++;
      continue;
    }

    // Paragraph
    const paraLines: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith("#") &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith("|") &&
      !lines[i].trim().match(/^[-*•]\s+/) &&
      !lines[i].trim().match(/^\d+\.\s+/)
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push({ type: "paragraph", content: paraLines.join(" ") });
  }

  return blocks;
}

// ── Inline Markdown Renderer ────────────────────────────────────────────────

function renderInline(text: string): React.ReactNode[] {
  // Regex pattern for bold (**text**), inline code (`code`), and italic (*text*)
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let keyIdx = 0;

  while (remaining.length > 0) {
    // Bold **text**
    const boldMatch = remaining.match(/\*\*(.*?)\*\*/);
    // Inline code `code`
    const codeMatch = remaining.match(/`(.*?)`/);

    // Pick whichever comes first
    let firstType: "bold" | "code" | null = null;
    let firstIndex = Infinity;

    if (boldMatch && boldMatch.index! < firstIndex) {
      firstIndex = boldMatch.index!;
      firstType = "bold";
    }
    if (codeMatch && codeMatch.index! < firstIndex) {
      firstIndex = codeMatch.index!;
      firstType = "code";
    }

    if (!firstType) {
      parts.push(<React.Fragment key={keyIdx++}>{remaining}</React.Fragment>);
      break;
    }

    // Push text before match
    if (firstIndex > 0) {
      parts.push(
        <React.Fragment key={keyIdx++}>
          {remaining.slice(0, firstIndex)}
        </React.Fragment>
      );
    }

    if (firstType === "bold" && boldMatch) {
      parts.push(
        <strong key={keyIdx++} className="font-semibold text-[var(--ink)]">
          {boldMatch[1]}
        </strong>
      );
      remaining = remaining.slice(firstIndex + boldMatch[0].length);
    } else if (firstType === "code" && codeMatch) {
      parts.push(
        <code
          key={keyIdx++}
          className="px-1.5 py-0.5 bg-[#f0ebd9] text-emerald-900 font-mono text-xs rounded border border-[#dfd7c2]"
        >
          {codeMatch[1]}
        </code>
      );
      remaining = remaining.slice(firstIndex + codeMatch[0].length);
    }
  }

  return parts;
}
