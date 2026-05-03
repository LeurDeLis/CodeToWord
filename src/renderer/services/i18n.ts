import type { SupportedLanguage } from '@shared/languages';
import type { CopyMode, DisplayLanguage, UiTheme } from '@shared/settings';

type TranslationKey =
  | 'toolbar.language'
  | 'toolbar.theme'
  | 'toolbar.font'
  | 'toolbar.fontSize'
  | 'toolbar.lineNumbers'
  | 'toolbar.open'
  | 'toolbar.save'
  | 'toolbar.clear'
  | 'toolbar.settings'
  | 'toolbar.format'
  | 'toolbar.formatting'
  | 'toolbar.highlightOnly'
  | 'toolbar.copyToWord'
  | 'toolbar.copied'
  | 'settings.title'
  | 'settings.appearance'
  | 'settings.appTheme'
  | 'settings.previewTheme'
  | 'settings.displayLanguage'
  | 'settings.font'
  | 'settings.fontSize'
  | 'settings.lineHeight'
  | 'settings.showLineNumbers'
  | 'settings.wrapLines'
  | 'settings.background'
  | 'settings.border'
  | 'settings.lineNumberBackground'
  | 'settings.convertTabs'
  | 'settings.borderRadius'
  | 'settings.padding'
  | 'settings.tabSize'
  | 'settings.formatting'
  | 'settings.printWidth'
  | 'settings.tabWidth'
  | 'settings.useTabs'
  | 'settings.semi'
  | 'settings.singleQuote'
  | 'settings.bracketSpacing'
  | 'settings.trailingComma'
  | 'settings.arrowParens'
  | 'settings.htmlWhitespace'
  | 'settings.clangStyle'
  | 'settings.pythonFormatter'
  | 'settings.pythonAutoFixIndentation'
  | 'settings.pythonIndentSize'
  | 'settings.timeoutMs'
  | 'settings.copy'
  | 'settings.defaultCopyMode'
  | 'settings.copyLineNumbers'
  | 'settings.wordCompatibleHtml'
  | 'settings.preserveEmptyLines'
  | 'settings.advanced'
  | 'settings.autoDetectLanguage'
  | 'settings.autoFormatOnPaste'
  | 'settings.restoreLastContent'
  | 'settings.largeFilePerformanceMode'
  | 'pane.editor'
  | 'pane.editorHint'
  | 'pane.preview'
  | 'pane.previewIdle'
  | 'pane.previewLoading'
  | 'pane.previewManual'
  | 'pane.previewRefresh'
  | 'pane.previewEmpty'
  | 'status.untitled'
  | 'status.ready'
  | 'status.lines'
  | 'status.characters'
  | 'status.lastCopied'
  | 'status.errorDetails'
  | 'error.title'
  | 'error.tool'
  | 'error.position'
  | 'error.close'
  | 'theme.light'
  | 'theme.dark'
  | 'theme.system'
  | 'language.zh-CN'
  | 'language.en-US';

const translations: Record<DisplayLanguage, Record<TranslationKey, string>> = {
  'zh-CN': {
    'toolbar.language': '\u8bed\u8a00',
    'toolbar.theme': '\u4e3b\u9898',
    'toolbar.font': '\u5b57\u4f53',
    'toolbar.fontSize': '\u5b57\u53f7',
    'toolbar.lineNumbers': '\u884c\u53f7',
    'toolbar.open': '\u6253\u5f00\u6587\u4ef6 Ctrl+O',
    'toolbar.save': '\u4fdd\u5b58\u6587\u4ef6 Ctrl+S',
    'toolbar.clear': '\u6e05\u7a7a Ctrl+L',
    'toolbar.settings': '\u8bbe\u7f6e Ctrl+,',
    'toolbar.format': '\u683c\u5f0f\u5316\u4ee3\u7801',
    'toolbar.formatting': '\u683c\u5f0f\u5316\u4e2d',
    'toolbar.highlightOnly': '\u4ec5\u9ad8\u4eae',
    'toolbar.copyToWord': '\u590d\u5236\u5230 Word',
    'toolbar.copied': '\u5df2\u590d\u5236',
    'settings.title': '\u8bbe\u7f6e',
    'settings.appearance': '\u5916\u89c2',
    'settings.appTheme': '\u5e94\u7528\u4e3b\u9898',
    'settings.previewTheme': '\u9884\u89c8\u4e3b\u9898',
    'settings.displayLanguage': '\u754c\u9762\u8bed\u8a00',
    'settings.font': '\u5b57\u4f53',
    'settings.fontSize': '\u5b57\u53f7',
    'settings.lineHeight': '\u884c\u9ad8',
    'settings.showLineNumbers': '\u663e\u793a\u884c\u53f7',
    'settings.wrapLines': '\u81ea\u52a8\u6362\u884c',
    'settings.background': '\u80cc\u666f\u8272',
    'settings.border': '\u8fb9\u6846',
    'settings.lineNumberBackground': '\u884c\u53f7\u80cc\u666f',
    'settings.convertTabs': 'Tab \u8f6c\u7a7a\u683c',
    'settings.borderRadius': '\u5706\u89d2',
    'settings.padding': '\u5185\u8fb9\u8ddd',
    'settings.tabSize': 'Tab \u5bbd\u5ea6',
    'settings.formatting': '\u683c\u5f0f\u5316',
    'settings.printWidth': '\u6362\u884c\u5bbd\u5ea6',
    'settings.tabWidth': '\u7f29\u8fdb\u5bbd\u5ea6',
    'settings.useTabs': 'useTabs',
    'settings.semi': 'semi',
    'settings.singleQuote': 'singleQuote',
    'settings.bracketSpacing': 'bracketSpacing',
    'settings.trailingComma': 'trailingComma',
    'settings.arrowParens': 'arrowParens',
    'settings.htmlWhitespace': 'HTML \u7a7a\u767d',
    'settings.clangStyle': 'C/C++ \u98ce\u683c',
    'settings.pythonFormatter': 'Python \u5de5\u5177',
    'settings.pythonAutoFixIndentation': 'Python \u81ea\u52a8\u4fee\u590d\u7f29\u8fdb',
    'settings.pythonIndentSize': 'Python \u7f29\u8fdb\u5bbd\u5ea6',
    'settings.timeoutMs': '\u8d85\u65f6 ms',
    'settings.copy': '\u590d\u5236',
    'settings.defaultCopyMode': '\u9ed8\u8ba4\u6a21\u5f0f',
    'settings.copyLineNumbers': '\u590d\u5236\u884c\u53f7',
    'settings.wordCompatibleHtml': 'Word \u517c\u5bb9 HTML',
    'settings.preserveEmptyLines': '\u4fdd\u7559\u7a7a\u884c',
    'settings.advanced': '\u9ad8\u7ea7',
    'settings.autoDetectLanguage': '\u81ea\u52a8\u68c0\u6d4b\u8bed\u8a00',
    'settings.autoFormatOnPaste': '\u7c98\u8d34\u540e\u81ea\u52a8\u683c\u5f0f\u5316',
    'settings.restoreLastContent': '\u6062\u590d\u4e0a\u6b21\u5185\u5bb9',
    'settings.largeFilePerformanceMode': '\u5927\u6587\u4ef6\u6027\u80fd\u6a21\u5f0f',
    'pane.editor': '\u4ee3\u7801\u7f16\u8f91\u533a',
    'pane.editorHint': '\u652f\u6301\u7c98\u8d34\u3001\u62d6\u62fd\u6587\u4ef6\u3001\u67e5\u627e\u66ff\u6362',
    'pane.preview': 'Word \u9884\u89c8\u533a',
    'pane.previewIdle': '\u590d\u5236\u524d\u9884\u89c8',
    'pane.previewLoading': '\u751f\u6210\u9ad8\u4eae\u4e2d',
    'pane.previewManual': '\u5927\u6587\u4ef6\u624b\u52a8\u5237\u65b0',
    'pane.previewRefresh': '\u5237\u65b0\u9884\u89c8',
    'pane.previewEmpty': '\u5728\u5de6\u4fa7\u8f93\u5165\u6216\u7c98\u8d34\u4ee3\u7801',
    'status.untitled': '\u672a\u547d\u540d',
    'status.ready': '\u5c31\u7eea',
    'status.lines': '\u884c',
    'status.characters': '\u5b57\u7b26',
    'status.lastCopied': '\u4e0a\u6b21\u590d\u5236',
    'status.errorDetails': '\u9519\u8bef\u8be6\u60c5',
    'error.title': '\u64cd\u4f5c\u5931\u8d25',
    'error.tool': '\u5de5\u5177',
    'error.position': '\u4f4d\u7f6e',
    'error.close': '\u5173\u95ed\u9519\u8bef\u9762\u677f',
    'theme.light': '\u6d45\u8272',
    'theme.dark': '\u6df1\u8272',
    'theme.system': '\u8ddf\u968f\u7cfb\u7edf',
    'language.zh-CN': '\u7b80\u4f53\u4e2d\u6587',
    'language.en-US': 'English'
  },
  'en-US': {
    'toolbar.language': 'Language',
    'toolbar.theme': 'Theme',
    'toolbar.font': 'Font',
    'toolbar.fontSize': 'Size',
    'toolbar.lineNumbers': 'Line #',
    'toolbar.open': 'Open File Ctrl+O',
    'toolbar.save': 'Save File Ctrl+S',
    'toolbar.clear': 'Clear Ctrl+L',
    'toolbar.settings': 'Settings Ctrl+,',
    'toolbar.format': 'Format Code',
    'toolbar.formatting': 'Formatting',
    'toolbar.highlightOnly': 'Highlight Only',
    'toolbar.copyToWord': 'Copy to Word',
    'toolbar.copied': 'Copied',
    'settings.title': 'Settings',
    'settings.appearance': 'Appearance',
    'settings.appTheme': 'App Theme',
    'settings.previewTheme': 'Preview Theme',
    'settings.displayLanguage': 'UI Language',
    'settings.font': 'Font',
    'settings.fontSize': 'Font Size',
    'settings.lineHeight': 'Line Height',
    'settings.showLineNumbers': 'Show Line Numbers',
    'settings.wrapLines': 'Wrap Lines',
    'settings.background': 'Background',
    'settings.border': 'Border',
    'settings.lineNumberBackground': 'Line Number Background',
    'settings.convertTabs': 'Convert Tabs to Spaces',
    'settings.borderRadius': 'Border Radius',
    'settings.padding': 'Padding',
    'settings.tabSize': 'Tab Size',
    'settings.formatting': 'Formatting',
    'settings.printWidth': 'printWidth',
    'settings.tabWidth': 'tabWidth',
    'settings.useTabs': 'useTabs',
    'settings.semi': 'semi',
    'settings.singleQuote': 'singleQuote',
    'settings.bracketSpacing': 'bracketSpacing',
    'settings.trailingComma': 'trailingComma',
    'settings.arrowParens': 'arrowParens',
    'settings.htmlWhitespace': 'HTML Whitespace',
    'settings.clangStyle': 'clang Style',
    'settings.pythonFormatter': 'Python Formatter',
    'settings.pythonAutoFixIndentation': 'Auto Fix Python Indent',
    'settings.pythonIndentSize': 'Python Indent Size',
    'settings.timeoutMs': 'Timeout ms',
    'settings.copy': 'Copy',
    'settings.defaultCopyMode': 'Default Mode',
    'settings.copyLineNumbers': 'Copy Line Numbers',
    'settings.wordCompatibleHtml': 'Word-Compatible HTML',
    'settings.preserveEmptyLines': 'Preserve Empty Lines',
    'settings.advanced': 'Advanced',
    'settings.autoDetectLanguage': 'Auto Detect Language',
    'settings.autoFormatOnPaste': 'Auto Format on Paste',
    'settings.restoreLastContent': 'Restore Last Content',
    'settings.largeFilePerformanceMode': 'Large File Performance Mode',
    'pane.editor': 'Code Editor',
    'pane.editorHint': 'Paste, drop files, find and replace',
    'pane.preview': 'Word Preview',
    'pane.previewIdle': 'Preview before copy',
    'pane.previewLoading': 'Rendering highlight',
    'pane.previewManual': 'Manual refresh for large files',
    'pane.previewRefresh': 'Refresh Preview',
    'pane.previewEmpty': 'Paste or type code on the left',
    'status.untitled': 'Untitled',
    'status.ready': 'Ready',
    'status.lines': 'lines',
    'status.characters': 'chars',
    'status.lastCopied': 'Last copied',
    'status.errorDetails': 'Error Details',
    'error.title': 'Action Failed',
    'error.tool': 'Tool',
    'error.position': 'Position',
    'error.close': 'Close error panel',
    'theme.light': 'Light',
    'theme.dark': 'Dark',
    'theme.system': 'System',
    'language.zh-CN': 'Simplified Chinese',
    'language.en-US': 'English'
  }
};

export function t(language: DisplayLanguage, key: TranslationKey) {
  return translations[language][key] ?? translations['zh-CN'][key] ?? key;
}

export function getUiThemeLabel(language: DisplayLanguage, uiTheme: UiTheme) {
  if (uiTheme === 'light') {
    return t(language, 'theme.light');
  }
  if (uiTheme === 'dark') {
    return t(language, 'theme.dark');
  }
  return t(language, 'theme.system');
}

export function getDisplayLanguageLabel(language: DisplayLanguage, displayLanguage: DisplayLanguage) {
  return t(language, displayLanguage === 'zh-CN' ? 'language.zh-CN' : 'language.en-US');
}

export function getCopyModeLabel(language: DisplayLanguage, copyMode: CopyMode) {
  if (copyMode === 'plain-text') {
    return language === 'en-US' ? 'Plain Text' : '\u7eaf\u6587\u672c\u4ee3\u7801';
  }
  if (copyMode === 'html-source') {
    return language === 'en-US' ? 'HTML Source' : 'HTML \u6e90\u7801';
  }
  if (copyMode === 'markdown') {
    return language === 'en-US' ? 'Markdown Fence' : 'Markdown \u4ee3\u7801\u5757';
  }
  return language === 'en-US' ? 'Rich HTML' : '\u5bcc\u6587\u672c HTML';
}

export function getSupportedLanguageLabel(
  language: DisplayLanguage,
  supportedLanguage: SupportedLanguage,
  fallback: string
) {
  if (supportedLanguage === 'auto') {
    return language === 'en-US' ? 'Auto Detect' : '\u81ea\u52a8\u68c0\u6d4b';
  }
  if (supportedLanguage === 'plaintext') {
    return language === 'en-US' ? 'Plain Text' : '\u7eaf\u6587\u672c';
  }
  if (supportedLanguage === 'bash') {
    return language === 'en-US' ? 'Bash / Shell' : 'Bash / Shell';
  }
  return fallback;
}
