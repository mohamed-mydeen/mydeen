import React from 'react';
import { isSafeUrl, isTableSeparatorLine, parseTableRow } from '../utils/markdownHelpers';

const INLINE_TOKEN_REGEX =
  /\[([^\]]+)\]\(((?:https?:\/\/|\/|mailto:)[^)\s]+)\)|`([^`]+)`|\*\*([^\n]+?)\*\*|\*([^*\n]+)\*|(https?:\/\/[^\s<)]+)|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

function cleanDanglingMarkers(segment: string): string {
  return segment.replace(/\*\*/g, '');
}

function renderInline(
  text: string,
  isUser: boolean,
  isDark: boolean,
  depth = 0
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;

  const linkClass = isUser
    ? 'underline underline-offset-2 font-medium text-[#191919] hover:opacity-75 break-all'
    : 'underline underline-offset-2 font-medium text-[#E9D18B] hover:text-[#F5F5F5] break-words';

  for (const match of text.matchAll(INLINE_TOKEN_REGEX)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      nodes.push(cleanDanglingMarkers(text.slice(lastIndex, idx)));
    }

    const [, mdLabel, mdUrl, codeText, boldText, italicText, bareUrl, email] = match;
    if (mdLabel && mdUrl && isSafeUrl(mdUrl)) {
      nodes.push(
        <a
          key={`${idx}-md`}
          href={mdUrl}
          target={mdUrl.startsWith('mailto:') || mdUrl.startsWith('/') ? undefined : '_blank'}
          rel={mdUrl.startsWith('mailto:') || mdUrl.startsWith('/') ? undefined : 'noopener noreferrer'}
          className={linkClass}
        >
          {depth < 2 ? renderInline(mdLabel, isUser, isDark, depth + 1) : cleanDanglingMarkers(mdLabel)}
        </a>
      );
    } else if (codeText) {
      nodes.push(
        <code
          key={`${idx}-code`}
          className="font-mono text-[11.5px] px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 break-all"
        >
          {codeText}
        </code>
      );
    } else if (boldText) {
      nodes.push(
        <strong key={`${idx}-bold`} className="font-semibold">
          {depth < 2 ? renderInline(boldText, isUser, isDark, depth + 1) : cleanDanglingMarkers(boldText)}
        </strong>
      );
    } else if (italicText) {
      nodes.push(
        <em key={`${idx}-em`} className="italic">
          {italicText}
        </em>
      );
    } else if (bareUrl && isSafeUrl(bareUrl)) {
      const cleanUrl = bareUrl.replace(/[.,!?;:]+$/, '');
      const trailing = bareUrl.slice(cleanUrl.length);
      nodes.push(
        <React.Fragment key={`${idx}-url`}>
          <a href={cleanUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
            {cleanUrl}
          </a>
          {trailing}
        </React.Fragment>
      );
    } else if (email) {
      nodes.push(
        <a key={`${idx}-email`} href={`mailto:${email}`} className={linkClass}>
          {email}
        </a>
      );
    } else {
      nodes.push(cleanDanglingMarkers(match[0]));
    }

    lastIndex = idx + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(cleanDanglingMarkers(text.slice(lastIndex)));
  }

  return nodes;
}

export const ChatMarkdown: React.FC<{ text: string; isUser: boolean; isDark: boolean }> = React.memo(
  ({ text, isUser, isDark }) => {
    const lines = text.split('\n');
    const blocks: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Fenced code block (handles incomplete closing fence during streaming)
      if (line.trim().startsWith('```')) {
        const codeLines: string[] = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i += 1;
        }
        blocks.push(
          <pre
            key={`pre-${i}`}
            className="my-2 p-2.5 rounded-lg bg-[#0d1117] text-slate-200 text-[11.5px] font-mono overflow-x-auto max-w-full"
          >
            <code>{codeLines.join('\n')}</code>
          </pre>
        );
        i += 1;
        continue;
      }

      // GitHub Flavored Markdown Table (header + separator + rows)
      if (
        line.includes('|') &&
        i + 1 < lines.length &&
        isTableSeparatorLine(lines[i + 1])
      ) {
        const headers = parseTableRow(line);
        i += 2; // Skip header & separator
        const rows: string[][] = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
          if (!isTableSeparatorLine(lines[i])) {
            rows.push(parseTableRow(lines[i]));
          }
          i += 1;
        }
        blocks.push(
          <div
            key={`tbl-${i}`}
            className="my-2 overflow-x-auto max-w-full rounded-lg border border-[#181818]/15 dark:border-white/15"
          >
            <table className="w-full text-left border-collapse text-[12px]">
              <thead>
                <tr className="bg-black/5 dark:bg-white/5 border-b border-[#181818]/15 dark:border-white/15">
                  {headers.map((h, idx) => (
                    <th key={idx} className="px-2.5 py-1.5 font-semibold whitespace-nowrap">
                      {renderInline(h, isUser, isDark)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181818]/10 dark:divide-white/10">
                {rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {headers.map((_, cIdx) => (
                      <td key={cIdx} className="px-2.5 py-1.5 align-top">
                        {renderInline(row[cIdx] ?? '', isUser, isDark)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      // Never display raw Markdown table separator lines (even mid-stream)
      if (isTableSeparatorLine(line)) {
        i += 1;
        continue;
      }

      // Headings
      const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
      if (headingMatch) {
        blocks.push(
          <p key={`h-${i}`} className="font-sans font-semibold text-[15.5px] mt-2.5 mb-1">
            {renderInline(headingMatch[2], isUser, isDark)}
          </p>
        );
        i += 1;
        continue;
      }

      // Unordered list
      if (/^\s*[-*]\s+/.test(line)) {
        const items: string[] = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
          i += 1;
        }
        blocks.push(
          <ul key={`ul-${i}`} className="list-disc pl-5 space-y-1.5 my-1 marker:text-[#E9D18B]">
            {items.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{renderInline(item, isUser, isDark)}</li>
            ))}
          </ul>
        );
        continue;
      }

      // Ordered list
      if (/^\s*\d+\.\s+/.test(line)) {
        const items: string[] = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
          i += 1;
        }
        blocks.push(
          <ol key={`ol-${i}`} className="list-decimal pl-4 space-y-1 my-1">
            {items.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{renderInline(item, isUser, isDark)}</li>
            ))}
          </ol>
        );
        continue;
      }

      if (!line.trim()) {
        blocks.push(<div key={`sp-${i}`} className="h-1.5" />);
        i += 1;
        continue;
      }

      blocks.push(
        <p key={`p-${i}`} className="leading-[1.65]">
          {renderInline(line, isUser, isDark)}
        </p>
      );
      i += 1;
    }

    return <div className="space-y-1.5 font-sans text-[15px] leading-[1.65] break-words min-w-0">{blocks}</div>;
  }
);
ChatMarkdown.displayName = 'ChatMarkdown';

