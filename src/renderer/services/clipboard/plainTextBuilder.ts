import type { SupportedLanguage } from '@shared/languages';

export function buildMarkdownFence(code: string, language: SupportedLanguage) {
  const fenceLanguage = language === 'plaintext' || language === 'auto' ? '' : language;
  return `\`\`\`${fenceLanguage}\n${code}\n\`\`\``;
}
