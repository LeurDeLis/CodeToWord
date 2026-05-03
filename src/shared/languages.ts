export type SupportedLanguage =
  | 'auto'
  | 'plaintext'
  | 'c'
  | 'cpp'
  | 'python'
  | 'html'
  | 'css'
  | 'javascript'
  | 'typescript'
  | 'bash'
  | 'json'
  | 'xml'
  | 'yaml'
  | 'markdown'
  | 'sql'
  | 'java'
  | 'csharp'
  | 'php'
  | 'ruby'
  | 'go'
  | 'rust';

export type FormatterKind = 'prettier' | 'clang-format' | 'ruff' | 'black' | 'shfmt' | 'none';

export type LanguageDefinition = {
  id: SupportedLanguage;
  label: string;
  aliases: string[];
  extensions: string[];
  shikiLang: string;
  formatter: FormatterKind;
};

export const LANGUAGE_DEFINITIONS: LanguageDefinition[] = [
  { id: 'auto', label: 'Auto Detect', aliases: ['auto', 'detect'], extensions: [], shikiLang: 'text', formatter: 'none' },
  { id: 'plaintext', label: 'Plain Text', aliases: ['plain', 'text', 'txt'], extensions: ['.txt', '.log'], shikiLang: 'text', formatter: 'none' },
  { id: 'c', label: 'C', aliases: ['c'], extensions: ['.c', '.h'], shikiLang: 'c', formatter: 'clang-format' },
  { id: 'cpp', label: 'C++', aliases: ['cpp', 'c++', 'cc', 'cxx'], extensions: ['.cpp', '.cc', '.cxx', '.hpp', '.hh', '.hxx'], shikiLang: 'cpp', formatter: 'clang-format' },
  { id: 'python', label: 'Python', aliases: ['python', 'py'], extensions: ['.py', '.pyw'], shikiLang: 'python', formatter: 'ruff' },
  { id: 'html', label: 'HTML', aliases: ['html', 'htm'], extensions: ['.html', '.htm'], shikiLang: 'html', formatter: 'prettier' },
  { id: 'css', label: 'CSS', aliases: ['css'], extensions: ['.css'], shikiLang: 'css', formatter: 'prettier' },
  { id: 'javascript', label: 'JavaScript', aliases: ['javascript', 'js', 'jsx'], extensions: ['.js', '.jsx', '.mjs', '.cjs'], shikiLang: 'javascript', formatter: 'prettier' },
  { id: 'typescript', label: 'TypeScript', aliases: ['typescript', 'ts', 'tsx'], extensions: ['.ts', '.tsx', '.mts', '.cts'], shikiLang: 'typescript', formatter: 'prettier' },
  { id: 'bash', label: 'Bash/Shell', aliases: ['bash', 'shell', 'sh', 'zsh'], extensions: ['.sh', '.bash', '.zsh'], shikiLang: 'bash', formatter: 'shfmt' },
  { id: 'json', label: 'JSON', aliases: ['json'], extensions: ['.json', '.jsonc'], shikiLang: 'json', formatter: 'prettier' },
  { id: 'xml', label: 'XML', aliases: ['xml'], extensions: ['.xml', '.xaml', '.svg'], shikiLang: 'xml', formatter: 'none' },
  { id: 'yaml', label: 'YAML', aliases: ['yaml', 'yml'], extensions: ['.yaml', '.yml'], shikiLang: 'yaml', formatter: 'prettier' },
  { id: 'markdown', label: 'Markdown', aliases: ['markdown', 'md'], extensions: ['.md', '.markdown'], shikiLang: 'markdown', formatter: 'prettier' },
  { id: 'sql', label: 'SQL', aliases: ['sql'], extensions: ['.sql'], shikiLang: 'sql', formatter: 'none' },
  { id: 'java', label: 'Java', aliases: ['java'], extensions: ['.java'], shikiLang: 'java', formatter: 'none' },
  { id: 'csharp', label: 'C#', aliases: ['c#', 'csharp', 'cs'], extensions: ['.cs'], shikiLang: 'csharp', formatter: 'none' },
  { id: 'php', label: 'PHP', aliases: ['php'], extensions: ['.php'], shikiLang: 'php', formatter: 'none' },
  { id: 'ruby', label: 'Ruby', aliases: ['ruby', 'rb'], extensions: ['.rb'], shikiLang: 'ruby', formatter: 'none' },
  { id: 'go', label: 'Go', aliases: ['go', 'golang'], extensions: ['.go'], shikiLang: 'go', formatter: 'none' },
  { id: 'rust', label: 'Rust', aliases: ['rust', 'rs'], extensions: ['.rs'], shikiLang: 'rust', formatter: 'none' }
];

export const LANGUAGE_BY_ID = Object.fromEntries(
  LANGUAGE_DEFINITIONS.map((language) => [language.id, language])
) as Record<SupportedLanguage, LanguageDefinition>;

export const FORMAT_CAPABLE_LANGUAGES = LANGUAGE_DEFINITIONS.filter(
  (language) => language.formatter !== 'none' && language.id !== 'auto'
).map((language) => language.id);

export function getLanguageLabel(language: SupportedLanguage): string {
  return LANGUAGE_BY_ID[language]?.label ?? language;
}

export function isFormatCapable(language: SupportedLanguage): boolean {
  return FORMAT_CAPABLE_LANGUAGES.includes(language);
}
