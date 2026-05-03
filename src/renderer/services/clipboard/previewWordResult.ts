import type { WordHtmlResult } from '@shared/formatter';
import type { SupportedLanguage } from '@shared/languages';
import type { AppSettings } from '@shared/settings';
import { buildWordHtml } from './wordHtmlBuilder';

export function normalizeCodeForPreviewCopy(code: string, settings: AppSettings) {
  let next = code;
  if (!settings.copy.preserveEmptyLines) {
    next = next.replace(/\n{3,}/g, '\n\n');
  }
  if (settings.appearance.convertTabsToSpaces) {
    next = next.replace(/\t/g, ' '.repeat(settings.appearance.tabSize));
  }
  return next;
}

export function buildWordResultFromPreview(
  code: string,
  language: SupportedLanguage,
  settings: AppSettings,
  highlightedHtml: string
): WordHtmlResult {
  return buildWordHtml({
    code,
    highlightedHtml,
    language,
    theme: settings.appearance.previewTheme,
    fontFamily: settings.appearance.fontFamily,
    fontSize: settings.appearance.fontSize,
    lineHeight: settings.appearance.lineHeight,
    showLineNumbers: settings.appearance.showLineNumbers,
    includeBackground: settings.appearance.includeBackground,
    includeBorder: settings.appearance.includeBorder,
    borderRadius: settings.appearance.borderRadius,
    padding: settings.appearance.padding,
    tabSize: settings.appearance.tabSize,
    showLineNumberBackground: settings.appearance.showLineNumberBackground
  });
}
