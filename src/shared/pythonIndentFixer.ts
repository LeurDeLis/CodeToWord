type RepairStrategy = 'continue-block' | 'dedent-on-flow' | 'round-only';

type ActiveBlock = {
  openerIndent: number;
  bodyIndent: number;
};

const DEDENT_BOUNDARY_PATTERN = /^(elif|else|except|finally|case)\b/;
const FLOW_DEDENT_PATTERN = /^(return|yield|raise)\b/;
const BLOCK_START_PATTERN = /:\s*(#.*)?$/;

function normalizeLeadingWhitespace(line: string, indentSize: number) {
  let index = 0;
  let indent = '';

  while (index < line.length) {
    const char = line[index];
    if (char === ' ') {
      indent += ' ';
      index += 1;
      continue;
    }
    if (char === '\t') {
      indent += ' '.repeat(indentSize);
      index += 1;
      continue;
    }
    break;
  }

  return {
    indent,
    content: line.slice(index)
  };
}

function countLeadingSpaces(line: string) {
  let count = 0;
  while (count < line.length && line[count] === ' ') {
    count += 1;
  }
  return count;
}

function roundIndent(value: number, indentSize: number) {
  return Math.max(0, Math.round(value / indentSize) * indentSize);
}

function opensPythonBlock(trimmed: string) {
  return trimmed.length > 0 && !trimmed.startsWith('#') && BLOCK_START_PATTERN.test(trimmed);
}

function shouldKeepInsideCurrentBlock(trimmed: string, strategy: RepairStrategy) {
  if (trimmed.startsWith('#')) {
    return false;
  }
  if (/^(@|def\b|class\b)/.test(trimmed)) {
    return false;
  }
  if (DEDENT_BOUNDARY_PATTERN.test(trimmed)) {
    return false;
  }
  if (strategy === 'dedent-on-flow' && FLOW_DEDENT_PATTERN.test(trimmed)) {
    return false;
  }
  return true;
}

function repairPythonIndentation(code: string, indentSize: number, strategy: RepairStrategy) {
  const normalized = code.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n');
  const repairedLines: string[] = [];
  const activeBlocks: ActiveBlock[] = [];
  let pendingBlock: ActiveBlock | undefined;
  let changed = false;

  for (const rawLine of lines) {
    const { indent, content } = normalizeLeadingWhitespace(rawLine, indentSize);
    const trimmed = content.trim();

    if (!trimmed) {
      repairedLines.push('');
      continue;
    }

    const originalIndent = countLeadingSpaces(indent);
    let targetIndent = originalIndent;

    if (pendingBlock) {
      targetIndent = pendingBlock.bodyIndent;
      activeBlocks.push(pendingBlock);
      pendingBlock = undefined;
    } else if (activeBlocks.length > 0) {
      const currentBlock = activeBlocks[activeBlocks.length - 1];

      if (strategy === 'round-only') {
        if (originalIndent > currentBlock.openerIndent && originalIndent < currentBlock.bodyIndent) {
          targetIndent = currentBlock.bodyIndent;
        } else {
          targetIndent = roundIndent(originalIndent, indentSize);
        }
      } else if (originalIndent <= currentBlock.openerIndent) {
        if (shouldKeepInsideCurrentBlock(trimmed, strategy)) {
          targetIndent = currentBlock.bodyIndent;
        } else {
          while (activeBlocks.length > 0 && originalIndent <= activeBlocks[activeBlocks.length - 1].openerIndent) {
            activeBlocks.pop();
          }
          const parentBlock = activeBlocks[activeBlocks.length - 1];
          if (!parentBlock) {
            targetIndent = 0;
          } else if (originalIndent > parentBlock.openerIndent && originalIndent < parentBlock.bodyIndent) {
            targetIndent = parentBlock.bodyIndent;
          } else {
            targetIndent = Math.max(parentBlock.bodyIndent, roundIndent(originalIndent, indentSize));
          }
        }
      } else if (originalIndent < currentBlock.bodyIndent) {
        targetIndent = currentBlock.bodyIndent;
      } else if (originalIndent % indentSize !== 0) {
        targetIndent = roundIndent(originalIndent, indentSize);
      }
    } else if (originalIndent % indentSize !== 0) {
      targetIndent = roundIndent(originalIndent, indentSize);
    }

    const originalLeadingWhitespace = rawLine.slice(0, rawLine.length - content.length);
    if (targetIndent !== originalIndent || originalLeadingWhitespace.includes('\t')) {
      changed = true;
    }

    repairedLines.push(`${' '.repeat(targetIndent)}${content}`);

    if (opensPythonBlock(trimmed)) {
      pendingBlock = {
        openerIndent: targetIndent,
        bodyIndent: targetIndent + indentSize
      };
    }
  }

  return {
    code: repairedLines.join('\n'),
    changed
  };
}

export function repairPythonIndentationVariants(code: string, indentSize = 4) {
  const variants = [
    repairPythonIndentation(code, indentSize, 'dedent-on-flow'),
    repairPythonIndentation(code, indentSize, 'continue-block'),
    repairPythonIndentation(code, indentSize, 'round-only')
  ];

  return Array.from(
    new Map(
      variants
        .filter((variant) => variant.changed && variant.code.trim() !== code.trim())
        .map((variant) => [variant.code, variant])
    ).values()
  );
}

export function isPythonIndentationError(raw: string) {
  return (
    raw.includes('unindent does not match any outer indentation level') ||
    raw.includes('unexpected indent') ||
    raw.includes('expected an indented block') ||
    raw.includes('IndentationError')
  );
}
