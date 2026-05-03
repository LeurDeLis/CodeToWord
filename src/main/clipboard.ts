import { clipboard } from 'electron';
import type { WordHtmlResult } from '../shared/formatter';

function ensureHtmlDocument(html: string) {
  if (/<!doctype html>/i.test(html) || /<html[\s>]/i.test(html)) {
    return html;
  }
  return `<!doctype html><html><head><meta charset="utf-8"></head><body><!--StartFragment-->${html}<!--EndFragment--></body></html>`;
}

export async function copyRichTextToClipboard(result: WordHtmlResult): Promise<void> {
  const html = ensureHtmlDocument(result.html);

  clipboard.clear();
  clipboard.write({
    text: result.plainText,
    html: html
  });
}

export async function copyPlainTextToClipboard(text: string): Promise<void> {
  clipboard.writeText(text);
}

export async function copyHtmlSourceToClipboard(html: string): Promise<void> {
  clipboard.writeText(html);
}
