import { Crosshair, MapPin } from 'lucide-react';
import { Fragment } from 'react';
import { linkAnatomyEntities } from '../../utils/anatomyLinker';

function buildEntityTooltip(entry, isEn) {
  if (entry.kind === 'landmark') {
    return isEn ? `Focus landmark: ${entry.label}` : `Focar acidente: ${entry.label}`;
  }
  return isEn ? `Focus in 3D: ${entry.label}` : `Focar no 3D: ${entry.label}`;
}

function renderTextWithLinks(text, linkIndex, onEntityClick, isEn, state) {
  if (!text) return null;
  if (!linkIndex || !onEntityClick) return text;

  const segments = linkAnatomyEntities(text, linkIndex);
  if (segments.length === 1 && segments[0].type === 'text') {
    if (text.includes(')')) {
      state.inParentheses = false;
    } else if (text.includes('(')) {
      state.inParentheses = true;
    }
    return text;
  }

  return segments.map((seg, idx) => {
    if (seg.type === 'text') {
      const value = seg.value;
      const lastOpen = value.lastIndexOf('(');
      const lastClose = value.lastIndexOf(')');
      if (lastOpen > lastClose) {
        state.inParentheses = true;
      } else if (lastClose > lastOpen) {
        state.inParentheses = false;
      }
      return <Fragment key={idx}>{value}</Fragment>;
    }

    // Evita link duplicado para nome latino entre parênteses referindo-se à mesma estrutura logo após o termo PT/EN
    if (state.inParentheses && state.lastEntityId && seg.entry.id === state.lastEntityId) {
      return (
        <em key={idx} className="italic text-zinc-400">
          {seg.value}
        </em>
      );
    }

    state.lastEntityId = seg.entry.id;
    const isLandmark = seg.entry.kind === 'landmark';
    const Icon = isLandmark ? MapPin : Crosshair;
    const tooltip = buildEntityTooltip(seg.entry, isEn);

    return (
      <button
        key={idx}
        type="button"
        onClick={() => onEntityClick(seg.entry)}
        title={tooltip}
        aria-label={tooltip}
        className={`inline-flex items-baseline gap-0.5 rounded px-0.5 text-left font-inherit text-white underline decoration-dotted underline-offset-[3px] transition hover:bg-white/10 hover:decoration-white ${
          isLandmark ? 'decoration-white/50' : 'decoration-white/35'
        }`}
      >
        <span>{seg.value}</span>
        <Icon
          aria-hidden="true"
          className={`h-[11px] w-[11px] shrink-0 self-center ${
            isLandmark ? 'text-zinc-200' : 'text-zinc-400'
          }`}
        />
      </button>
    );
  });
}

function renderInline(text, linkIndex, onEntityClick, isEn) {
  if (!text) return null;

  // Estado compartilhado na linha para suprimir link repetido entre parênteses (ex.: **supraespinhal** (*musculus supraspinatus*))
  const state = { lastEntityId: null, inParentheses: false };

  const pattern = /(\*\*([^*]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`)/g;
  const nodes = [];
  let lastIndex = 0;
  let key = 0;

  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      nodes.push(
        <Fragment key={`t-${key++}`}>
          {renderTextWithLinks(text.slice(lastIndex, start), linkIndex, onEntityClick, isEn, state)}
        </Fragment>,
      );
    }
    if (match[2] !== undefined) {
      nodes.push(
        <strong key={`b-${key++}`} className="font-semibold text-white">
          {renderTextWithLinks(match[2], linkIndex, onEntityClick, isEn, state)}
        </strong>,
      );
    } else if (match[3] !== undefined) {
      nodes.push(
        <em key={`i-${key++}`} className="italic text-zinc-300">
          {renderTextWithLinks(match[3], linkIndex, onEntityClick, isEn, state)}
        </em>,
      );
    } else if (match[4] !== undefined) {
      nodes.push(
        <code
          key={`c-${key++}`}
          className="rounded bg-white/8 px-1 py-0.5 font-mono text-[11px] text-zinc-100"
        >
          {match[4]}
        </code>,
      );
    }
    lastIndex = start + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <Fragment key={`t-${key++}`}>
        {renderTextWithLinks(text.slice(lastIndex), linkIndex, onEntityClick, isEn, state)}
      </Fragment>,
    );
  }

  return nodes;
}

function parseBlocks(markdown) {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      i += 1;
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const paragraphLines = [trimmed];
    i += 1;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        /^#{1,4}\s+/.test(next) ||
        /^[-*•]\s+/.test(next) ||
        /^\d+[.)]\s+/.test(next)
      ) {
        break;
      }
      paragraphLines.push(next);
      i += 1;
    }
    blocks.push({ type: 'p', text: paragraphLines.join(' ') });
  }

  return blocks;
}

export function MarkdownMessage({ content, linkIndex = null, onEntityClick = null, isEn = false }) {
  const blocks = parseBlocks(content);

  if (blocks.length === 0) return null;

  return (
    <div className="space-y-2 text-xs leading-relaxed text-zinc-200">
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          const sizeClass =
            block.level <= 2
              ? 'text-[12px] font-semibold tracking-tight text-white'
              : 'text-[11px] font-semibold uppercase tracking-wide text-zinc-300';
          return (
            <h4 key={index} className={`${index > 0 ? 'pt-1' : ''} ${sizeClass}`}>
              {renderInline(block.text, linkIndex, onEntityClick, isEn)}
            </h4>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={index} className="space-y-1 pl-3.5">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="list-disc marker:text-zinc-500">
                  {renderInline(item, linkIndex, onEntityClick, isEn)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={index} className="space-y-1 pl-4">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="list-decimal marker:text-zinc-500">
                  {renderInline(item, linkIndex, onEntityClick, isEn)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={index} className="text-zinc-200">
            {renderInline(block.text, linkIndex, onEntityClick, isEn)}
          </p>
        );
      })}
    </div>
  );
}
