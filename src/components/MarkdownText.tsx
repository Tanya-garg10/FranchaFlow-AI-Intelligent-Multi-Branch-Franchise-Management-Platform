import React from 'react';

type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'code'; text: string }
  | { type: 'paragraph'; text: string };

function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (/^```/.test(line.trim())) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        buf.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ type: 'code', text: buf.join('\n') });
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2] });
      i++;
      continue;
    }

    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (bullet || numbered) {
      const ordered = Boolean(numbered);
      const items: string[] = [];
      while (i < lines.length) {
        const l = lines[i];
        const m = ordered
          ? l.match(/^\s*\d+[.)]\s+(.*)$/)
          : l.match(/^\s*[-*•]\s+(.*)$/);
        if (!m) break;
        items.push(m[1]);
        i++;
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }

    if (line.trim() === '') {
      i++;
      continue;
    }

    const buf: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4})\s/.test(lines[i]) &&
      !/^\s*[-*•]\s/.test(lines[i]) &&
      !/^\s*\d+[.)]\s/.test(lines[i]) &&
      !/^```/.test(lines[i].trim())
    ) {
      buf.push(lines[i]);
      i++;
    }
    blocks.push({ type: 'paragraph', text: buf.join('\n') });
  }

  return blocks;
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let k = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-t${k++}`}>{text.slice(last, match.index)}</React.Fragment>
      );
    }
    const token = match[0];
    if (token.startsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}-b${k++}`} className="font-semibold text-[#18181B]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`')) {
      nodes.push(
        <code
          key={`${keyPrefix}-c${k++}`}
          className="rounded bg-[#E4E4E7]/60 px-1 py-0.5 font-mono text-[0.85em] text-[#18181B]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      nodes.push(
        <em key={`${keyPrefix}-i${k++}`}>{token.slice(1, -1)}</em>
      );
    }
    last = match.index + token.length;
  }

  if (last < text.length) {
    nodes.push(<React.Fragment key={`${keyPrefix}-end`}>{text.slice(last)}</React.Fragment>);
  }

  return nodes;
}

export function MarkdownText({ content }: { content: string }) {
  const blocks = parseBlocks(content);

  return (
    <div className="space-y-2.5">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'heading': {
            const cls =
              block.level <= 1
                ? 'text-sm font-bold text-[#18181B]'
                : block.level === 2
                ? 'text-[13px] font-bold text-[#18181B]'
                : 'text-[13px] font-semibold text-[#18181B]';
            return (
              <p key={idx} className={cls}>
                {renderInline(block.text, `h${idx}`)}
              </p>
            );
          }
          case 'list': {
            if (block.ordered) {
              return (
                <ol key={idx} className="list-decimal space-y-1.5 pl-5 marker:text-[#71717A]">
                  {block.items.map((item, i) => (
                    <li key={i}>{renderInline(item, `ol${idx}-${i}`)}</li>
                  ))}
                </ol>
              );
            }
            return (
              <ul key={idx} className="space-y-1.5">
                {block.items.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#A1A1AA]" />
                    <span>{renderInline(item, `li${idx}-${i}`)}</span>
                  </li>
                ))}
              </ul>
            );
          }
          case 'code':
            return (
              <pre
                key={idx}
                className="overflow-x-auto rounded-md bg-[#18181B] p-3 font-mono text-[12px] leading-relaxed text-[#E4E4E7]"
              >
                <code>{block.text}</code>
              </pre>
            );
          default:
            return (
              <p key={idx} className="whitespace-pre-line">
                {renderInline(block.text, `p${idx}`)}
              </p>
            );
        }
      })}
    </div>
  );
}
