import type { WordHtmlResult } from '@shared/formatter';
import { PREVIEW_THEME_BY_ID, type PreviewThemeId } from '@shared/themes';

export type BuildWordHtmlOptions = {
  code: string;
  highlightedHtml: string;
  language: string;
  theme: string;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  showLineNumbers: boolean;
  includeBackground: boolean;
  includeBorder: boolean;
  borderRadius: number;
  padding: number;
  tabSize: number;
  showLineNumberBackground?: boolean;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(value: string): string {
  return escapeHtml(value).replace(/`/g, '&#96;');
}

function normalizeNewlines(value: string) {
  return value.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function preserveInlineWhitespace(lineHtml: string, tabSize: number) {
  let result = '';
  let insideTag = false;

  for (let index = 0; index < lineHtml.length; index += 1) {
    const char = lineHtml[index];

    if (char === '<') {
      insideTag = true;
      result += char;
      continue;
    }

    if (char === '>') {
      insideTag = false;
      result += char;
      continue;
    }

    if (insideTag) {
      result += char;
      continue;
    }

    if (char === ' ') {
      result += '&nbsp;';
      continue;
    }

    if (char === '\t') {
      result += '&nbsp;'.repeat(tabSize);
      continue;
    }

    result += char;
  }

  return result;
}

function extractCodeInnerHtml(highlightedHtml: string) {
  const match = highlightedHtml.match(/<code[^>]*>([\s\S]*?)<\/code>/i);
  const inner = match ? match[1] : highlightedHtml;
  return inner
    .replace(/\sclass="[^"]*"/g, '')
    .replace(/\sdata-[a-z0-9-]+="[^"]*"/gi, '');
}

function splitHighlightedLines(highlightedHtml: string, codeLines: string[]) {
  const inner = normalizeNewlines(extractCodeInnerHtml(highlightedHtml));
  let lines = inner.length > 0 ? inner.split('\n') : [];
  if (lines.length === codeLines.length + 1 && lines[lines.length - 1] === '') {
    lines = lines.slice(0, -1);
  }

  if (lines.length !== codeLines.length) {
    return codeLines.map((line) => escapeHtml(line));
  }

  return lines.map((line, index) => (line.length > 0 ? line : codeLines[index] === '' ? '&nbsp;' : line));
}

function addWordColorFallbacks(lineHtml: string) {
  return lineHtml.replace(/<span style="([^"]*color\s*:\s*(#[0-9a-f]{3,8})[^"]*)"([^>]*)>([\s\S]*?)<\/span>/gi, (_match, style, color, attrs, content) => {
    const normalizedColor = color.toUpperCase();
    const wordStyle = /mso-style-textfill-fill-color/i.test(style)
      ? style
      : `${style};mso-style-textfill-fill-color:${normalizedColor}`;
    return `<span style="${wordStyle}"${attrs}><font color="${normalizedColor}">${content}</font></span>`;
  });
}

function getTheme(themeId: string) {
  return PREVIEW_THEME_BY_ID[themeId as PreviewThemeId] ?? PREVIEW_THEME_BY_ID['github-light'];
}

function styleRecord(styles: Record<string, string | number | undefined>) {
  return Object.entries(styles)
    .filter(([, value]) => value !== undefined && value !== '')
    .map(([key, value]) => `${key}:${value}`)
    .join(';');
}

function toPt(value: number) {
  return `${Math.round(value * 100) / 100}pt`;
}

export function buildWordHtml(options: BuildWordHtmlOptions): WordHtmlResult {
  const theme = getTheme(options.theme);
  const code = normalizeNewlines(options.code);
  const codeLines = code.split('\n');
  const highlightedLines = splitHighlightedLines(options.highlightedHtml, codeLines).map((line) =>
    addWordColorFallbacks(preserveInlineWhitespace(line, options.tabSize))
  );
  const fontFamily = escapeAttr(options.fontFamily);
  const fontSize = `${options.fontSize}pt`;
  const lineHeightPt = toPt(Math.max(options.fontSize * options.lineHeight, options.fontSize + 1));
  const backgroundColor = options.includeBackground ? theme.background : 'transparent';
  const border = options.includeBorder ? `1px solid ${theme.isDark ? '#4b5563' : '#d0d7de'}` : 'none';
  const lineNumberWidth = Math.max(24, Math.ceil((String(Math.max(codeLines.length, 1)).length + 1) * options.fontSize * 0.9));
  const baseTextStyle = {
    'font-family': fontFamily,
    'font-size': fontSize,
    'line-height': lineHeightPt,
    'mso-line-height-alt': lineHeightPt,
    color: theme.foreground,
    'tab-size': options.tabSize,
    '-moz-tab-size': options.tabSize,
    margin: 0,
    'mso-line-height-rule': 'exactly'
  };
  const lineBlockStyle = styleRecord({
    ...baseTextStyle,
    'white-space': 'nowrap',
    width: '100%'
  });
  const innerTableRows = [];

  for (let index = 0; index < highlightedLines.length; index += 1) {
    const lineHtml = highlightedLines[index] || '&nbsp;';
    if (options.showLineNumbers) {
      const lineNumberStyle = styleRecord({
        ...baseTextStyle,
        color: theme.lineNumberColor,
        'background-color': options.includeBackground && options.showLineNumberBackground !== false ? theme.lineNumberBackground : 'transparent',
        'text-align': 'right',
        'vertical-align': 'top',
        'user-select': 'none',
        padding: '0 12px 0 0',
        width: `${lineNumberWidth}pt`
      });
      const codeCellStyle = styleRecord({
        ...baseTextStyle,
        'vertical-align': 'top',
        width: '100%',
        padding: '0 0 0 12px'
      });

      innerTableRows.push(
        `<tr><td style="${lineNumberStyle}"><div style="${lineBlockStyle}">${index + 1}</div></td><td style="${codeCellStyle}"><div style="${lineBlockStyle}">${lineHtml}</div></td></tr>`
      );
      continue;
    }

    innerTableRows.push(
      `<tr><td style="${styleRecord({
        ...baseTextStyle,
        width: '100%',
        padding: 0,
        'vertical-align': 'top'
      })}"><div style="${lineBlockStyle}">${lineHtml}</div></td></tr>`
    );
  }

  const fragment = `<table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="${styleRecord({
    width: '100%',
    'border-collapse': 'separate',
    'border-spacing': 0,
    margin: 0,
    'mso-table-lspace': '0pt',
    'mso-table-rspace': '0pt'
  })}"><tbody><tr><td style="${styleRecord({
    'background-color': backgroundColor,
    border,
    'border-radius': `${options.borderRadius}px`,
    padding: `${options.padding}px`,
    margin: 0
  })}"><table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="${styleRecord({
    width: '100%',
    'border-collapse': 'collapse',
    'border-spacing': 0,
    'table-layout': 'fixed',
    margin: 0,
    'mso-table-lspace': '0pt',
    'mso-table-rspace': '0pt'
  })}"><tbody>${innerTableRows.join('')}</tbody></table></td></tr></tbody></table>`;

  const languageMeta = escapeAttr(options.language);
  const html = `<!doctype html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
  <meta name="generator" content="CodeToWord">
  <meta name="code-language" content="${languageMeta}">
  <title>CodeToWord</title>
</head>
<body style="margin:0;padding:0;">
<!--StartFragment-->${fragment}<!--EndFragment-->
</body>
</html>`;

  return {
    html,
    plainText: code
  };
}

export function extractWordHtmlFragment(html: string) {
  const match = html.match(/<!--StartFragment-->([\s\S]*?)<!--EndFragment-->/i);
  return match ? match[1] : html;
}
