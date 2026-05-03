import type { PreviewThemeId } from './themes';

export type UiTheme = 'light' | 'dark' | 'system';
export type DisplayLanguage = 'zh-CN' | 'en-US';
export type CopyMode = 'rich-html' | 'plain-text' | 'html-source' | 'markdown';
export type ClangStyle = 'LLVM' | 'Google' | 'Chromium' | 'Mozilla' | 'WebKit' | 'Microsoft' | 'file';
export type PythonFormatter = 'ruff' | 'black';

export type PrettierTrailingComma = 'none' | 'es5' | 'all';
export type PrettierArrowParens = 'avoid' | 'always';
export type HtmlWhitespaceSensitivity = 'css' | 'strict' | 'ignore';

export type FormattingSettings = {
  printWidth: number;
  tabWidth: number;
  useTabs: boolean;
  semi: boolean;
  singleQuote: boolean;
  trailingComma: PrettierTrailingComma;
  bracketSpacing: boolean;
  arrowParens: PrettierArrowParens;
  htmlWhitespaceSensitivity: HtmlWhitespaceSensitivity;
  clangStyle: ClangStyle;
  clangIndentWidth: number;
  clangColumnLimit: number;
  clangUseTabs: boolean;
  pythonFormatter: PythonFormatter;
  pythonAutoFixIndentation: boolean;
  pythonIndentSize: number;
  pythonLineLength: number;
  shellIndentSize: number;
  shellBinaryNextLine: boolean;
  shellSwitchCaseIndent: boolean;
  shellSimplify: boolean;
  timeoutMs: number;
  autoFormatOnPaste: boolean;
};

export type AppearanceSettings = {
  uiTheme: UiTheme;
  previewTheme: PreviewThemeId;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  showLineNumbers: boolean;
  wrapLines: boolean;
  includeBackground: boolean;
  includeBorder: boolean;
  borderRadius: number;
  padding: number;
  tabSize: number;
  preserveTabs: boolean;
  convertTabsToSpaces: boolean;
  showLineNumberBackground: boolean;
};

export type CopySettings = {
  defaultMode: CopyMode;
  includeLineNumbers: boolean;
  wordCompatibleHtml: boolean;
  preserveEmptyLines: boolean;
  includeBackground: boolean;
  includeBorder: boolean;
};

export type AdvancedSettings = {
  displayLanguage: DisplayLanguage;
  autoDetectLanguage: boolean;
  restoreLastContent: boolean;
  recentFilesEnabled: boolean;
  largeFilePerformanceMode: boolean;
  enableLogs: boolean;
};

export type AppSettings = {
  appearance: AppearanceSettings;
  formatting: FormattingSettings;
  copy: CopySettings;
  advanced: AdvancedSettings;
};

export type PersistedSession = {
  lastContent: string;
  lastFileName?: string;
};

export const DEFAULT_FONT_FAMILY =
  '"Cascadia Code", "Consolas", "JetBrains Mono", "Fira Code", "Courier New", monospace';

export const FONT_OPTIONS = [
  DEFAULT_FONT_FAMILY,
  '"Cascadia Code", Consolas, monospace',
  'Consolas, "Courier New", monospace',
  '"JetBrains Mono", Consolas, monospace',
  '"Fira Code", Consolas, monospace',
  '"Courier New", monospace'
];

export const FONT_SIZE_OPTIONS = [8, 9, 10, 10.5, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];

export const DEFAULT_SETTINGS: AppSettings = {
  appearance: {
    uiTheme: 'light',
    previewTheme: 'github-light',
    fontFamily: DEFAULT_FONT_FAMILY,
    fontSize: 10.5,
    lineHeight: 1.45,
    showLineNumbers: true,
    wrapLines: false,
    includeBackground: true,
    includeBorder: true,
    borderRadius: 6,
    padding: 16,
    tabSize: 4,
    preserveTabs: true,
    convertTabsToSpaces: false,
    showLineNumberBackground: true
  },
  formatting: {
    printWidth: 100,
    tabWidth: 2,
    useTabs: false,
    semi: true,
    singleQuote: true,
    trailingComma: 'es5',
    bracketSpacing: true,
    arrowParens: 'always',
    htmlWhitespaceSensitivity: 'css',
    clangStyle: 'LLVM',
    clangIndentWidth: 2,
    clangColumnLimit: 100,
    clangUseTabs: false,
    pythonFormatter: 'ruff',
    pythonAutoFixIndentation: true,
    pythonIndentSize: 4,
    pythonLineLength: 88,
    shellIndentSize: 2,
    shellBinaryNextLine: false,
    shellSwitchCaseIndent: true,
    shellSimplify: true,
    timeoutMs: 8000,
    autoFormatOnPaste: false
  },
  copy: {
    defaultMode: 'rich-html',
    includeLineNumbers: true,
    wordCompatibleHtml: true,
    preserveEmptyLines: true,
    includeBackground: true,
    includeBorder: true
  },
  advanced: {
    displayLanguage: 'zh-CN',
    autoDetectLanguage: true,
    restoreLastContent: true,
    recentFilesEnabled: false,
    largeFilePerformanceMode: true,
    enableLogs: false
  }
};

export function mergeSettings(input: Partial<AppSettings> | undefined): AppSettings {
  return {
    appearance: { ...DEFAULT_SETTINGS.appearance, ...input?.appearance },
    formatting: { ...DEFAULT_SETTINGS.formatting, ...input?.formatting },
    copy: { ...DEFAULT_SETTINGS.copy, ...input?.copy },
    advanced: { ...DEFAULT_SETTINGS.advanced, ...input?.advanced }
  };
}
