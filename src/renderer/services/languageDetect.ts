import { LANGUAGE_DEFINITIONS, type SupportedLanguage } from '@shared/languages';

const extensionMap = new Map<string, SupportedLanguage>();
const aliasMap = new Map<string, SupportedLanguage>();

for (const language of LANGUAGE_DEFINITIONS) {
  for (const extension of language.extensions) {
    extensionMap.set(extension.toLowerCase(), language.id);
  }
  for (const alias of language.aliases) {
    aliasMap.set(alias.toLowerCase(), language.id);
  }
}

export function normalizeLanguage(input: string): SupportedLanguage {
  const key = input.trim().toLowerCase();
  return aliasMap.get(key) ?? (LANGUAGE_DEFINITIONS.some((language) => language.id === key) ? (key as SupportedLanguage) : 'plaintext');
}

export function detectLanguageByFilename(filename: string): SupportedLanguage {
  const clean = filename.trim().toLowerCase();
  const extensionMatch = clean.match(/(\.[^.\\/:]+)$/);
  if (!extensionMatch) {
    return 'plaintext';
  }
  return extensionMap.get(extensionMatch[1]) ?? 'plaintext';
}

function detectByShebang(firstLine: string): SupportedLanguage | undefined {
  if (!firstLine.startsWith('#!')) {
    return undefined;
  }
  if (/\b(bash|sh|zsh|fish)\b/.test(firstLine)) {
    return 'bash';
  }
  if (/\bpython[0-9.]*\b/.test(firstLine)) {
    return 'python';
  }
  if (/\bnode\b/.test(firstLine)) {
    return 'javascript';
  }
  if (/\bruby\b/.test(firstLine)) {
    return 'ruby';
  }
  return undefined;
}

export function detectLanguageByContent(code: string): SupportedLanguage {
  const trimmed = code.trim();
  if (!trimmed) {
    return 'plaintext';
  }

  const firstLine = trimmed.split(/\r?\n/, 1)[0];
  const shebang = detectByShebang(firstLine);
  if (shebang) {
    return shebang;
  }

  if (/^<!doctype\s+html/i.test(trimmed) || /<html[\s>]/i.test(trimmed)) {
    return 'html';
  }
  if (/^\s*[{[]/.test(trimmed)) {
    try {
      JSON.parse(trimmed);
      return 'json';
    } catch {
      // Keep going with weak heuristics.
    }
  }
  if (/^\s*<\?xml\b/i.test(trimmed) || /<\/?[a-zA-Z][\w:-]*(\s|>|\/>)/.test(trimmed)) {
    return 'xml';
  }
  if (/^\s*#include\s+[<"]/.test(trimmed)) {
    return /std::|#include\s+<iostream>|template\s*</.test(trimmed) ? 'cpp' : 'c';
  }
  if (/\b(def|class)\s+[A-Za-z_]\w*.*:/.test(trimmed) || /\bfrom\s+\w+\s+import\b/.test(trimmed)) {
    return 'python';
  }
  if (/\b(function|const|let|var|import|export)\b/.test(trimmed) || /=>/.test(trimmed)) {
    return /\binterface\s+\w+|:\s*(string|number|boolean)\b|type\s+\w+\s*=/.test(trimmed) ? 'typescript' : 'javascript';
  }
  if (/\bSELECT\b[\s\S]+\bFROM\b/i.test(trimmed)) {
    return 'sql';
  }
  if (/^\s*---\s*$|^[\w.-]+:\s+/m.test(trimmed)) {
    return 'yaml';
  }
  if (/^#\s+.+/m.test(trimmed) || /```/.test(trimmed)) {
    return 'markdown';
  }
  if (/\b(public\s+class|System\.out\.println)\b/.test(trimmed)) {
    return 'java';
  }
  if (/\busing\s+System;|\bnamespace\s+\w+/.test(trimmed)) {
    return 'csharp';
  }
  if (/\bpackage\s+main\b|\bfunc\s+main\s*\(/.test(trimmed)) {
    return 'go';
  }
  if (/\bfn\s+main\s*\(|\blet\s+mut\b/.test(trimmed)) {
    return 'rust';
  }
  if (/\b(if|then|fi|for|done|case|esac)\b/.test(trimmed) && /\$[A-Za-z_]/.test(trimmed)) {
    return 'bash';
  }

  return 'plaintext';
}

export function detectLanguage(filename: string | undefined, code: string): SupportedLanguage {
  if (filename) {
    const byFile = detectLanguageByFilename(filename);
    if (byFile !== 'plaintext') {
      return byFile;
    }
  }
  return detectLanguageByContent(code);
}
