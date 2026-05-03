import { createHighlighter } from 'shiki';
import { LANGUAGE_BY_ID, type SupportedLanguage } from '@shared/languages';
import { PREVIEW_THEME_BY_ID, PREVIEW_THEMES, type PreviewThemeId } from '@shared/themes';

let highlighterPromise: ReturnType<typeof createHighlighter> | undefined;

const SHIKI_LANGS = [
  'c',
  'cpp',
  'python',
  'html',
  'css',
  'javascript',
  'typescript',
  'bash',
  'json',
  'xml',
  'yaml',
  'markdown',
  'sql',
  'java',
  'csharp',
  'php',
  'ruby',
  'go',
  'rust'
];

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

async function getHighlighter() {
  highlighterPromise ??= createHighlighter({
    themes: Array.from(new Set(PREVIEW_THEMES.map((theme) => theme.shikiTheme))) as never[],
    langs: SHIKI_LANGS as never[]
  });
  return highlighterPromise;
}

export async function highlightCodeToHtml(code: string, language: SupportedLanguage, previewTheme: PreviewThemeId) {
  const definition = LANGUAGE_BY_ID[language] ?? LANGUAGE_BY_ID.plaintext;
  const theme = PREVIEW_THEME_BY_ID[previewTheme] ?? PREVIEW_THEME_BY_ID['github-light'];

  if (definition.shikiLang === 'text' || !code) {
    return `<pre style="background-color:${theme.background};color:${theme.foreground}"><code>${escapeHtml(code)}</code></pre>`;
  }

  try {
    const highlighter = await getHighlighter();
    return highlighter.codeToHtml(code, {
      lang: definition.shikiLang as never,
      theme: theme.shikiTheme as never
    });
  } catch {
    return `<pre style="background-color:${theme.background};color:${theme.foreground}"><code>${escapeHtml(code)}</code></pre>`;
  }
}
