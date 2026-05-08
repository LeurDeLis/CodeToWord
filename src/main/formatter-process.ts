import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import prettier from 'prettier';
import type { FormatterError, FormatterInput, FormatterOutput } from '../shared/formatter';
import type { SupportedLanguage } from '../shared/languages';
import { isPythonIndentationError, repairPythonIndentationVariants } from '../shared/pythonIndentFixer';

type ExternalRunOptions = {
  executable: string;
  fallbackCommand: string;
  args: string[];
  stdin: string;
  timeoutMs: number;
  formatterName: string;
  language: SupportedLanguage;
};

type PrettierParser = 'babel' | 'typescript' | 'html' | 'css' | 'json' | 'yaml' | 'markdown';

const PRETTIER_PARSERS: Partial<Record<SupportedLanguage, PrettierParser>> = {
  javascript: 'babel',
  typescript: 'typescript',
  html: 'html',
  css: 'css',
  json: 'json',
  yaml: 'yaml',
  markdown: 'markdown'
};

const ANSI_ESCAPE_PATTERN = /\u001b\[[0-9;?]*[ -/]*[@-~]/g;

function makeFormatterError(error: Partial<FormatterError> & Pick<FormatterError, 'message' | 'formatterName' | 'language'>): FormatterError {
  return {
    message: error.message,
    formatterName: error.formatterName,
    language: error.language,
    line: error.line,
    column: error.column,
    rawError: error.rawError
  };
}

function sanitizeFormatterOutput(raw: string) {
  return raw.replace(ANSI_ESCAPE_PATTERN, '').replace(/\r\n/g, '\n').trim();
}

function extractLineColumn(raw: string): Pick<FormatterError, 'line' | 'column'> {
  const cleaned = sanitizeFormatterOutput(raw);
  const patterns = [
    /(?:^|\s)[^:\n]+\.(?:py|js|ts|tsx|jsx|c|cpp|h|hpp|sh|html|css|json|ya?ml|md):(\d+):(\d+)/i,
    /:(\d+):(\d+):/,
    /line\s+(\d+),?\s+column\s+(\d+)/i,
    /at\s+line\s+(\d+)/i
  ];

  for (const pattern of patterns) {
    const match = cleaned.match(pattern);
    if (match) {
      return {
        line: Number(match[1]),
        column: match[2] ? Number(match[2]) : undefined
      };
    }
  }

  return {};
}

function buildFriendlyFormatterMessage(formatterName: string, language: SupportedLanguage, raw: string) {
  const cleaned = sanitizeFormatterOutput(raw);
  const { line, column } = extractLineColumn(cleaned);

  if (language === 'python') {
    if (cleaned.includes('unindent does not match any outer indentation level')) {
      return `Python 缩进不一致：第 ${line ?? '?'} 行的缩进层级不匹配，请先修正缩进后再格式化。`;
    }
    if (cleaned.includes('unexpected indent')) {
      return `Python 缩进错误：第 ${line ?? '?'} 行出现了多余的缩进。`;
    }
    if (cleaned.includes('expected an indented block')) {
      return `Python 缺少缩进块：第 ${line ?? '?'} 行附近需要补全正确的缩进。`;
    }
    if (cleaned.includes('Failed to parse')) {
      return `Python 代码解析失败${line ? `：第 ${line} 行` : ''}${column ? `，第 ${column} 列` : ''}。`;
    }
  }

  const firstLine = cleaned.split('\n').find((lineText) => lineText.trim().length > 0);
  return firstLine || `${formatterName} exited with an error.`;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, formatterName: string, language: SupportedLanguage): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(
        makeFormatterError({
          message: `${formatterName} timed out after ${Math.round(timeoutMs / 1000)} seconds.`,
          formatterName,
          language
        })
      );
    }, timeoutMs);

    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

function getFormatterBinary(binaryName: string) {
  const localPath = path.join(process.resourcesPath ?? process.cwd(), 'resources', 'formatters', 'win32', binaryName);
  const devPath = path.join(process.cwd(), 'resources', 'formatters', 'win32', binaryName);

  if (fs.existsSync(localPath)) {
    return localPath;
  }
  if (fs.existsSync(devPath)) {
    return devPath;
  }
  return binaryName.replace(/\.exe$/i, '');
}

function runExternalFormatter(options: ExternalRunOptions): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(options.executable, options.args, {
      shell: false,
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let stdout = '';
    let stderr = '';
    let finished = false;

    const timer = setTimeout(() => {
      finished = true;
      child.kill();
      reject(
        makeFormatterError({
          message: `${options.formatterName} timed out after ${Math.round(options.timeoutMs / 1000)} seconds.`,
          formatterName: options.formatterName,
          language: options.language,
          rawError: stderr
        })
      );
    }, options.timeoutMs);

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });

    child.on('error', (error: NodeJS.ErrnoException) => {
      clearTimeout(timer);
      if (finished) {
        return;
      }
      reject(
        makeFormatterError({
          message:
            error.code === 'ENOENT'
              ? `${options.formatterName} was not found. Put the binary in resources/formatters/win32 or add it to PATH.`
              : error.message,
          formatterName: options.formatterName,
          language: options.language,
          rawError: error.stack
        })
      );
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      if (finished) {
        return;
      }
      if (code === 0) {
        resolve(stdout);
        return;
      }
      const cleanedStderr = sanitizeFormatterOutput(stderr);
      reject(
        makeFormatterError({
          message: buildFriendlyFormatterMessage(options.formatterName, options.language, cleanedStderr || stderr),
          formatterName: options.formatterName,
          language: options.language,
          rawError: cleanedStderr || stderr.trim() || `${options.formatterName} exited with code ${code}.`,
          ...extractLineColumn(cleanedStderr || stderr)
        })
      );
    });

    child.stdin?.end(options.stdin, 'utf8');
  });
}

function isFormatterMissing(error: unknown) {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const candidate = error as Partial<FormatterError>;
  return (
    candidate.message?.includes('was not found') === true ||
    candidate.rawError?.includes('ENOENT') === true
  );
}

function isFormatterError(value: unknown): value is FormatterError {
  return Boolean(value && typeof value === 'object' && 'message' in value && 'formatterName' in value);
}

async function formatWithPrettier(input: FormatterInput): Promise<FormatterOutput> {
  const parser = PRETTIER_PARSERS[input.language];
  if (!parser) {
    return {
      code: input.code,
      formatted: false,
      formatterName: 'Prettier',
      warnings: [`${input.language} is not supported by Prettier in this app.`]
    };
  }

  try {
    const code = await withTimeout(
      Promise.resolve().then(() =>
        prettier.format(input.code, {
          parser,
          printWidth: input.options.printWidth,
          tabWidth: input.options.tabWidth,
          useTabs: input.options.useTabs,
          semi: input.options.semi,
          singleQuote: input.options.singleQuote,
          trailingComma: input.options.trailingComma,
          bracketSpacing: input.options.bracketSpacing,
          arrowParens: input.options.arrowParens,
          htmlWhitespaceSensitivity: input.options.htmlWhitespaceSensitivity
        })
      ),
      input.options.timeoutMs,
      'Prettier',
      input.language
    );

    return {
      code,
      formatted: true,
      formatterName: 'Prettier'
    };
  } catch (error) {
    const rawError = sanitizeFormatterOutput(error instanceof Error ? error.stack ?? error.message : String(error));
    throw makeFormatterError({
      message: buildFriendlyFormatterMessage('Prettier', input.language, rawError || (error instanceof Error ? error.message : 'Prettier failed.')),
      formatterName: 'Prettier',
      language: input.language,
      rawError,
      ...extractLineColumn(rawError)
    });
  }
}

function buildClangStyle(input: FormatterInput) {
  if (input.options.clangStyle === 'file') {
    return 'file';
  }
  const useTab = input.options.clangUseTabs ? 'Always' : 'Never';
  const columnLimit = input.options.printWidth;
  return `{ BasedOnStyle: ${input.options.clangStyle}, IndentWidth: ${input.options.clangIndentWidth}, ColumnLimit: ${columnLimit}, UseTab: ${useTab} }`;
}

async function formatWithClang(input: FormatterInput): Promise<FormatterOutput> {
  const executable = getFormatterBinary('clang-format.exe');
  const assumedFile = input.language === 'c' ? 'input.c' : 'input.cpp';
  
  try {
    const code = await runExternalFormatter({
      executable,
      fallbackCommand: 'clang-format',
      args: [`--style=${buildClangStyle(input)}`, `--assume-filename=${assumedFile}`],
      stdin: input.code,
      timeoutMs: input.options.timeoutMs,
      formatterName: 'clang-format',
      language: input.language
    });

    return {
      code,
      formatted: true,
      formatterName: 'clang-format'
    };
  } catch (error) {
    if (isFormatterMissing(error)) {
      return {
        code: input.code,
        formatted: false,
        formatterName: 'clang-format',
        warnings: [
          '未找到 clang-format 格式化器。请把 clang-format.exe 放到 resources/formatters/win32，或将其加入 PATH。'
        ]
      };
    }
    throw error;
  }
}

async function formatWithPython(input: FormatterInput): Promise<FormatterOutput> {
  const preferred = input.options.pythonFormatter === 'black' ? 'black' : 'ruff';
  const fallback = preferred === 'ruff' ? 'black' : 'ruff';

  async function runPythonFormatter(formatterName: 'ruff' | 'black', code: string) {
    const executable = getFormatterBinary(`${formatterName}.exe`);
    const args =
      formatterName === 'black'
        ? ['--quiet', '--line-length', String(input.options.printWidth), '-']
        : ['format', '--line-length', String(input.options.printWidth), '--stdin-filename', 'input.py', '-'];

    return runExternalFormatter({
      executable,
      fallbackCommand: formatterName,
      args,
      stdin: code,
      timeoutMs: input.options.timeoutMs,
      formatterName,
      language: input.language
    });
  }

  async function runAutoIndentRepair(formatterName: 'ruff' | 'black', error: unknown) {
    if (!input.options.pythonAutoFixIndentation || !isFormatterError(error)) {
      return undefined;
    }
    if (!isPythonIndentationError(error.rawError ?? error.message)) {
      return undefined;
    }

    const variants = repairPythonIndentationVariants(input.code, input.options.pythonIndentSize);
    for (const variant of variants) {
      try {
        const code = await runPythonFormatter(formatterName, variant.code);
        return {
          code,
          formatted: true,
          formatterName,
          warnings: ['已自动修复 Python 缩进后完成格式化。']
        } satisfies FormatterOutput;
      } catch {
        // Try the next repair strategy.
      }
    }

    return undefined;
  }

  try {
    const code = await runPythonFormatter(preferred, input.code);
    return {
      code,
      formatted: true,
      formatterName: preferred
    };
  } catch (preferredError) {
    const repaired = await runAutoIndentRepair(preferred, preferredError);
    if (repaired) {
      return repaired;
    }

    if (!isFormatterMissing(preferredError)) {
      throw preferredError;
    }

    try {
      const code = await runPythonFormatter(fallback, input.code);
      return {
        code,
        formatted: true,
        formatterName: fallback,
        warnings: [`未找到 ${preferred}，已自动改用 ${fallback}。`]
      };
    } catch (fallbackError) {
      const fallbackRepaired = await runAutoIndentRepair(fallback, fallbackError);
      if (fallbackRepaired) {
        return {
          ...fallbackRepaired,
          warnings: [`未找到 ${preferred}，已自动改用 ${fallback}。`, ...(fallbackRepaired.warnings ?? [])]
        };
      }

      if (!isFormatterMissing(fallbackError)) {
        throw fallbackError;
      }

      return {
        code: input.code,
        formatted: false,
        formatterName: 'python',
        warnings: [
          '未找到 Python 格式化器。请把 ruff.exe 或 black.exe 放到 resources/formatters/win32，或把 ruff/black 加入 PATH。'
        ]
      };
    }
  }
}

async function formatWithShell(input: FormatterInput): Promise<FormatterOutput> {
  const executable = getFormatterBinary('shfmt.exe');
  const args = ['-i', String(input.options.shellIndentSize), '-filename', 'input.sh'];
  if (input.options.shellBinaryNextLine) {
    args.push('-bn');
  }
  if (input.options.shellSwitchCaseIndent) {
    args.push('-ci');
  }
  if (input.options.shellSimplify) {
    args.push('-s');
  }

  try {
    const code = await runExternalFormatter({
      executable,
      fallbackCommand: 'shfmt',
      args,
      stdin: input.code,
      timeoutMs: input.options.timeoutMs,
      formatterName: 'shfmt',
      language: input.language
    });

    return {
      code,
      formatted: true,
      formatterName: 'shfmt'
    };
  } catch (error) {
    if (isFormatterMissing(error)) {
      return {
        code: input.code,
        formatted: false,
        formatterName: 'shfmt',
        warnings: [
          '未找到 shfmt 格式化器。请把 shfmt.exe 放到 resources/formatters/win32，或将其加入 PATH。'
        ]
      };
    }
    throw error;
  }
}

export async function formatCode(input: FormatterInput): Promise<FormatterOutput> {
  if (!input.code.trim()) {
    throw makeFormatterError({
      message: 'Code is empty. Paste or type code before formatting.',
      formatterName: 'none',
      language: input.language
    });
  }

  if (input.language === 'auto' || input.language === 'plaintext') {
    return {
      code: input.code,
      formatted: false,
      formatterName: 'none',
      warnings: ['This language is highlighted only and has no formatter configured.']
    };
  }

  if (PRETTIER_PARSERS[input.language]) {
    return formatWithPrettier(input);
  }

  if (input.language === 'c' || input.language === 'cpp') {
    return formatWithClang(input);
  }

  if (input.language === 'python') {
    return formatWithPython(input);
  }

  if (input.language === 'bash') {
    return formatWithShell(input);
  }

  return {
    code: input.code,
    formatted: false,
    formatterName: 'none',
    warnings: ['This language currently supports syntax highlighting and Word copy, but not code formatting.']
  };
}
