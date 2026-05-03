import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import type { WordHtmlResult } from '@shared/formatter';
import { getLanguageLabel, isFormatCapable } from '@shared/languages';
import { DEFAULT_SETTINGS, type AppSettings, type DisplayLanguage } from '@shared/settings';
import { getUiMatchedPreviewThemeId } from '@shared/themes';
import { CodeEditor } from './components/CodeEditor';
import { ErrorPanel } from './components/ErrorPanel';
import { PreviewPane } from './components/PreviewPane';
import { SettingsPanel } from './components/SettingsPanel';
import { StatusBar } from './components/StatusBar';
import { Toolbar } from './components/Toolbar';
import { buildMarkdownFence } from './services/clipboard/plainTextBuilder';
import { buildWordResultFromPreview, normalizeCodeForPreviewCopy } from './services/clipboard/previewWordResult';
import { formatCode } from './services/formatters';
import { highlightCodeToHtml } from './services/highlighter/shikiHighlighter';
import { t } from './services/i18n';
import { detectLanguage } from './services/languageDetect';
import { useAppStore } from './stores/appStore';
import { useSettingsStore } from './stores/settingsStore';

function getLineCount(code: string) {
  return code ? code.split(/\r\n|\r|\n/).length : 0;
}

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function getErrorMessage(error: unknown) {
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error.message;
  }
  return String(error);
}

function toErrorLike(error: unknown) {
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string') {
    return error as { message: string; rawError?: string };
  }
  return { message: String(error) };
}

function localeText(language: DisplayLanguage, zh: string, en: string) {
  return language === 'en-US' ? en : zh;
}

function resolveUiTheme(uiTheme: AppSettings['appearance']['uiTheme']) {
  if (uiTheme === 'system') {
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return uiTheme;
}

export default function App() {
  const code = useAppStore((state) => state.code);
  const fileName = useAppStore((state) => state.fileName);
  const selectedLanguage = useAppStore((state) => state.selectedLanguage);
  const detectedLanguage = useAppStore((state) => state.detectedLanguage);
  const cursorLine = useAppStore((state) => state.cursorLine);
  const cursorColumn = useAppStore((state) => state.cursorColumn);
  const status = useAppStore((state) => state.status);
  const statusText = useAppStore((state) => state.statusText);
  const lastCopyTime = useAppStore((state) => state.lastCopyTime);
  const error = useAppStore((state) => state.error);
  const setCode = useAppStore((state) => state.setCode);
  const setFile = useAppStore((state) => state.setFile);
  const setSelectedLanguage = useAppStore((state) => state.setSelectedLanguage);
  const setDetectedLanguage = useAppStore((state) => state.setDetectedLanguage);
  const setCursor = useAppStore((state) => state.setCursor);
  const setStatus = useAppStore((state) => state.setStatus);
  const setError = useAppStore((state) => state.setError);
  const setLastCopyTime = useAppStore((state) => state.setLastCopyTime);

  const settings = useSettingsStore((state) => state.settings);
  const settingsLoaded = useSettingsStore((state) => state.loaded);
  const loadSettings = useSettingsStore((state) => state.load);
  const setSettings = useSettingsStore((state) => state.setSettings);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [errorOpen, setErrorOpen] = useState(false);
  const [lastPreviewResult, setLastPreviewResult] = useState<WordHtmlResult | undefined>();
  const [editorWidthPercent, setEditorWidthPercent] = useState(55);
  const workspaceRef = useRef<HTMLElement | null>(null);

  const uiLanguage = settings.advanced.displayLanguage;
  const effectiveUiTheme = useMemo(() => resolveUiTheme(settings.appearance.uiTheme), [settings.appearance.uiTheme]);
  const effectivePreviewTheme = settings.appearance.previewTheme;
  const previewSettings = settings;

  const prevUiThemeRef = useRef(effectiveUiTheme);
  useEffect(() => {
    if (prevUiThemeRef.current !== effectiveUiTheme) {
      prevUiThemeRef.current = effectiveUiTheme;
      const currentSettings = useSettingsStore.getState().settings;
      const matchedTheme = getUiMatchedPreviewThemeId(currentSettings.appearance.previewTheme, effectiveUiTheme);
      if (matchedTheme !== currentSettings.appearance.previewTheme) {
        void setSettings({
          ...currentSettings,
          appearance: { ...currentSettings.appearance, previewTheme: matchedTheme }
        });
      }
    }
  }, [effectiveUiTheme, setSettings]);
  const effectiveLanguage = selectedLanguage === 'auto' ? detectedLanguage : selectedLanguage;
  const canFormatCurrent = isFormatCapable(effectiveLanguage);
  const lineCount = useMemo(() => getLineCount(code), [code]);
  const charCount = code.length;

  useEffect(() => {
    void (async () => {
      await loadSettings();
      const freshSettings = useSettingsStore.getState().settings;
      if (freshSettings.advanced.restoreLastContent) {
        const session = await window.codeword.loadSession();
        if (session.lastContent) {
          setFile(session.lastFileName, session.lastContent);
        }
      }
    })();
  }, [loadSettings, setFile]);

  useEffect(() => {
    document.documentElement.dataset.theme = effectiveUiTheme;
    void window.codeword.setUiTheme(effectiveUiTheme);
  }, [effectiveUiTheme]);

  useEffect(() => {
    if (!error && status === 'idle' && (statusText === 'Ready' || statusText === '\u5c31\u7eea')) {
      setStatus('idle', t(uiLanguage, 'status.ready'));
    }
  }, [error, setStatus, status, statusText, uiLanguage]);

  useEffect(() => {
    if (!settings.advanced.autoDetectLanguage && selectedLanguage === 'auto') {
      setDetectedLanguage('plaintext');
      return;
    }

    if (selectedLanguage === 'auto') {
      setDetectedLanguage(detectLanguage(fileName, code));
    } else {
      setDetectedLanguage(selectedLanguage);
    }
  }, [code, fileName, selectedLanguage, settings.advanced.autoDetectLanguage, setDetectedLanguage]);

  useEffect(() => {
    if (!settingsLoaded || !settings.advanced.restoreLastContent) {
      return;
    }

    const timer = window.setTimeout(() => {
      void window.codeword.saveSession({ lastContent: code, lastFileName: fileName });
    }, 500);

    return () => window.clearTimeout(timer);
  }, [code, fileName, settingsLoaded, settings.advanced.restoreLastContent]);

  useEffect(() => {
    if (!settingsOpen) {
      return;
    }

    const closeOnOutsidePointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      if (target.closest('.settings-panel') || target.closest('[data-settings-toggle]')) {
        return;
      }
      setSettingsOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsidePointerDown, true);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePointerDown, true);
  }, [settingsOpen]);

  const buildCurrentWordResult = useCallback(async () => {
    const previewCode = normalizeCodeForPreviewCopy(code, previewSettings);
    const highlightedHtml = await highlightCodeToHtml(previewCode, effectiveLanguage, previewSettings.appearance.previewTheme);
    const result = buildWordResultFromPreview(previewCode, effectiveLanguage, previewSettings, highlightedHtml);
    setLastPreviewResult(result);
    return result;
  }, [code, effectiveLanguage, previewSettings]);

  const handleOpen = useCallback(async () => {
    try {
      const result = await window.codeword.openFile();
      if (result.canceled || result.content === undefined) {
        return;
      }

      setFile(result.fileName, result.content);
      if (selectedLanguage === 'auto') {
        setDetectedLanguage(detectLanguage(result.fileName, result.content));
      }

      setStatus(
        'idle',
        localeText(uiLanguage, `\u5df2\u6253\u5f00 ${result.fileName ?? ''}`.trim(), `Opened ${result.fileName ?? ''}`.trim())
      );
      setError(undefined);
    } catch (openError) {
      setError({
        message: localeText(
          uiLanguage,
          `\u6587\u4ef6\u8bfb\u53d6\u5931\u8d25\uff1a${getErrorMessage(openError)}`,
          `Failed to open file: ${getErrorMessage(openError)}`
        )
      });
      setErrorOpen(true);
    }
  }, [selectedLanguage, setDetectedLanguage, setError, setFile, setStatus, uiLanguage]);

  const handleSave = useCallback(async () => {
    try {
      const result = await window.codeword.saveFile({
        content: code,
        defaultPath: fileName,
        filters: [
          { name: 'Code files', extensions: ['txt', 'js', 'ts', 'py', 'html', 'css', 'cpp', 'c', 'sh', 'json', 'md'] },
          { name: 'All files', extensions: ['*'] }
        ]
      });

      if (!result.canceled) {
        setStatus('idle', localeText(uiLanguage, '\u6587\u4ef6\u5df2\u4fdd\u5b58', 'File saved'));
      }
    } catch (saveError) {
      setError({
        message: localeText(
          uiLanguage,
          `\u6587\u4ef6\u4fdd\u5b58\u5931\u8d25\uff1a${getErrorMessage(saveError)}`,
          `Failed to save file: ${getErrorMessage(saveError)}`
        )
      });
      setErrorOpen(true);
    }
  }, [code, fileName, setError, setStatus, uiLanguage]);

  const handleFormat = useCallback(async () => {
    const state = useAppStore.getState();
    const currentSettings = useSettingsStore.getState().settings;
    const currentLanguage =
      state.selectedLanguage === 'auto' ? detectLanguage(state.fileName, state.code) : state.selectedLanguage;

    if (state.selectedLanguage === 'auto') {
      setDetectedLanguage(currentLanguage);
    }

    if (!state.code.trim()) {
      setError({
        message: localeText(
          uiLanguage,
          '\u4ee3\u7801\u4e3a\u7a7a\uff0c\u8bf7\u5148\u8f93\u5165\u6216\u7c98\u8d34\u4ee3\u7801\u3002',
          'Code is empty. Paste or type code before formatting.'
        )
      });
      setErrorOpen(true);
      return;
    }

    if (!isFormatCapable(currentLanguage)) {
      setStatus(
        'idle',
        localeText(
          uiLanguage,
          `${getLanguageLabel(currentLanguage)} \u4ec5\u652f\u6301\u9ad8\u4eae\uff0c\u4e0d\u683c\u5f0f\u5316`,
          `${getLanguageLabel(currentLanguage)} supports highlighting only.`
        )
      );
      return;
    }

    setStatus('formatting', t(uiLanguage, 'toolbar.formatting'));
    setError(undefined);

    try {
      const result = await formatCode({
        code: state.code,
        language: currentLanguage,
        options: currentSettings.formatting
      });

      if (result.formatted) {
        setCode(result.code);
        setStatus(
          'formatted',
          result.warnings?.[0] ??
            localeText(
              uiLanguage,
              `${result.formatterName} \u683c\u5f0f\u5316\u5b8c\u6210`,
              `${result.formatterName} formatting completed`
            )
        );
      } else {
        setStatus(
          'idle',
          result.warnings?.[0] ??
            localeText(
              uiLanguage,
              '\u5f53\u524d\u8bed\u8a00\u4ec5\u652f\u6301\u9ad8\u4eae\uff0c\u4e0d\u683c\u5f0f\u5316',
              'This language supports highlighting only.'
            )
        );
      }
    } catch (formatError) {
      setError(toErrorLike(formatError));
      setErrorOpen(true);
    }
  }, [setCode, setDetectedLanguage, setError, setStatus, uiLanguage]);

  const handleCopy = useCallback(async () => {
    if (!code.trim()) {
      setError({
        message: localeText(
          uiLanguage,
          '\u4ee3\u7801\u4e3a\u7a7a\uff0c\u65e0\u6cd5\u590d\u5236\u3002',
          'Code is empty. Nothing to copy.'
        )
      });
      setErrorOpen(true);
      return;
    }

    const mode = previewSettings.copy.defaultMode;
    const copyText = normalizeCodeForPreviewCopy(code, previewSettings);
    setStatus('copying', localeText(uiLanguage, '\u590d\u5236\u4e2d', 'Copying'));
    setError(undefined);

    try {
      const wordResult = mode === 'plain-text' || mode === 'markdown' ? undefined : await buildCurrentWordResult();

      if (mode === 'rich-html') {
        try {
          await window.codeword.copyRichText(wordResult ?? lastPreviewResult ?? (await buildCurrentWordResult()));
          setStatus(
            'copied',
            localeText(
              uiLanguage,
              '\u5df2\u6309\u9884\u89c8\u533a\u6837\u5f0f\u590d\u5236\u5230 Word',
              'Copied to Word using preview style'
            )
          );
        } catch (copyError) {
          await window.codeword.copyPlainText(copyText);
          setStatus(
            'copied',
            localeText(
              uiLanguage,
              `\u5bcc\u6587\u672c\u5931\u8d25\uff0c\u5df2\u964d\u7ea7\u7eaf\u6587\u672c\uff1a${getErrorMessage(copyError)}`,
              `Rich HTML failed, copied plain text: ${getErrorMessage(copyError)}`
            )
          );
        }
      } else if (mode === 'plain-text') {
        await window.codeword.copyPlainText(copyText);
        setStatus('copied', localeText(uiLanguage, '\u5df2\u590d\u5236\u7eaf\u6587\u672c', 'Plain text copied'));
      } else if (mode === 'html-source') {
        await window.codeword.copyHtmlSource((wordResult ?? (await buildCurrentWordResult())).html);
        setStatus('copied', localeText(uiLanguage, '\u5df2\u590d\u5236 HTML \u6e90\u7801', 'HTML source copied'));
      } else {
        await window.codeword.copyPlainText(buildMarkdownFence(copyText, effectiveLanguage));
        setStatus(
          'copied',
          localeText(uiLanguage, '\u5df2\u590d\u5236 Markdown \u4ee3\u7801\u5757', 'Markdown fence copied')
        );
      }

      setLastCopyTime(nowTime());
      window.setTimeout(() => {
        if (useAppStore.getState().status === 'copied') {
          useAppStore.getState().setStatus('idle', t(uiLanguage, 'status.ready'));
        }
      }, 1500);
    } catch (copyError) {
      setError({
        message: localeText(
          uiLanguage,
          `\u526a\u8d34\u677f\u5199\u5165\u5931\u8d25\uff1a${getErrorMessage(copyError)}`,
          `Clipboard write failed: ${getErrorMessage(copyError)}`
        )
      });
      setErrorOpen(true);
    }
  }, [buildCurrentWordResult, code, effectiveLanguage, lastPreviewResult, previewSettings, setError, setLastCopyTime, setStatus, uiLanguage]);

  const handleClear = useCallback(() => {
    setCode('');
    setStatus('idle', localeText(uiLanguage, '\u5df2\u6e05\u7a7a', 'Cleared'));
    setError(undefined);
  }, [setCode, setError, setStatus, uiLanguage]);

  const handleSettingsChange = useCallback(
    (next: AppSettings) => {
      void setSettings(next);
    },
    [setSettings]
  );

  const updateAppearance = useCallback(
    (recipe: (settings: AppSettings) => AppSettings) => {
      void setSettings(recipe(settings));
    },
    [setSettings, settings]
  );

  useEffect(() => {
    const remove = window.codeword.onMenuAction((action) => {
      if (action === 'open-file') {
        void handleOpen();
      } else if (action === 'save-file') {
        void handleSave();
      } else if (action === 'format-code') {
        void handleFormat();
      } else if (action === 'copy-word') {
        void handleCopy();
      } else if (action === 'clear-code') {
        handleClear();
      } else if (action === 'open-settings') {
        setSettingsOpen(true);
      }
    });

    return remove;
  }, [handleClear, handleCopy, handleFormat, handleOpen, handleSave]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const ctrl = event.ctrlKey || event.metaKey;
      if (!ctrl) {
        return;
      }

      if (event.key.toLowerCase() === 'o') {
        event.preventDefault();
        void handleOpen();
      } else if (event.key.toLowerCase() === 's') {
        event.preventDefault();
        void handleSave();
      } else if (event.shiftKey && event.key.toLowerCase() === 'f') {
        event.preventDefault();
        void handleFormat();
      } else if (event.shiftKey && event.key.toLowerCase() === 'c') {
        event.preventDefault();
        void handleCopy();
      } else if (event.key.toLowerCase() === 'l') {
        event.preventDefault();
        handleClear();
      } else if (event.key === ',') {
        event.preventDefault();
        setSettingsOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClear, handleCopy, handleFormat, handleOpen, handleSave]);

  const handlePasteCode = useCallback(() => {
    if (!settings.formatting.autoFormatOnPaste) {
      return;
    }

    window.setTimeout(() => {
      void handleFormat();
    }, 250);
  }, [handleFormat, settings.formatting.autoFormatOnPaste]);

  const handleSplitPointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const workspace = workspaceRef.current;
    if (!workspace || window.innerWidth <= 999) {
      return;
    }

    event.preventDefault();
    setSettingsOpen(false);
    const pointerId = event.pointerId;
    event.currentTarget.setPointerCapture(pointerId);

    const updateRatio = (clientX: number) => {
      const rect = workspace.getBoundingClientRect();
      const next = ((clientX - rect.left) / rect.width) * 100;
      setEditorWidthPercent(Math.min(75, Math.max(25, next)));
    };

    updateRatio(event.clientX);

    const onPointerMove = (moveEvent: globalThis.PointerEvent) => {
      updateRatio(moveEvent.clientX);
    };
    const onPointerUp = () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
    };

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp, { once: true });
  }, []);

  return (
    <div className="app-shell">
      <Toolbar
        uiLanguage={uiLanguage}
        language={selectedLanguage}
        theme={effectivePreviewTheme}
        fontFamily={settings.appearance.fontFamily}
        fontSize={settings.appearance.fontSize}
        showLineNumbers={settings.appearance.showLineNumbers}
        formatting={status === 'formatting'}
        copied={status === 'copied'}
        canFormat={canFormatCurrent}
        onLanguageChange={setSelectedLanguage}
        onThemeChange={(theme) =>
          updateAppearance((draft) => ({ ...draft, appearance: { ...draft.appearance, previewTheme: theme } }))
        }
        onFontFamilyChange={(fontFamily) =>
          updateAppearance((draft) => ({ ...draft, appearance: { ...draft.appearance, fontFamily } }))
        }
        onFontSizeChange={(fontSize) =>
          updateAppearance((draft) => ({ ...draft, appearance: { ...draft.appearance, fontSize } }))
        }
        onShowLineNumbersChange={(showLineNumbers) =>
          updateAppearance((draft) => ({ ...draft, appearance: { ...draft.appearance, showLineNumbers } }))
        }
        onOpen={handleOpen}
        onSave={handleSave}
        onFormat={handleFormat}
        onCopy={handleCopy}
        onClear={handleClear}
        onSettings={() => setSettingsOpen(true)}
        settingsToggleAttribute="true"
      />

      <main
        ref={workspaceRef}
        className={settingsOpen ? 'workspace with-settings' : 'workspace'}
        style={{ '--editor-width': `${editorWidthPercent}%` } as CSSProperties}
      >
        <section className="pane editor-pane">
          <div className="pane-header">
            <div>
              <strong>{t(uiLanguage, 'pane.editor')}</strong>
              <span>{fileName ?? t(uiLanguage, 'pane.editorHint')}</span>
            </div>
          </div>
          <CodeEditor
            code={code}
            language={effectiveLanguage}
            uiTheme={settings.appearance.uiTheme}
            wrapLines={settings.appearance.wrapLines}
            onChange={setCode}
            onCursorChange={setCursor}
            onFileDrop={(droppedFileName, content) => {
              setFile(droppedFileName, content);
              if (selectedLanguage === 'auto') {
                setDetectedLanguage(detectLanguage(droppedFileName, content));
              }
            }}
            onPasteCode={handlePasteCode}
          />
        </section>

        <div
          className="pane-resizer"
          role="separator"
          aria-orientation="vertical"
          aria-label={uiLanguage === 'en-US' ? 'Resize editor and preview panes' : '调整编辑区和预览区宽度'}
          tabIndex={0}
          onPointerDown={handleSplitPointerDown}
        />

        <PreviewPane
          code={normalizeCodeForPreviewCopy(code, previewSettings)}
          language={effectiveLanguage}
          settings={previewSettings}
          uiLanguage={uiLanguage}
          onReady={(result) => {
            setLastPreviewResult(result);
          }}
        />
      </main>

      <ErrorPanel uiLanguage={uiLanguage} error={error} open={errorOpen} onClose={() => setErrorOpen(false)} />
      <SettingsPanel
        open={settingsOpen}
        settings={settingsLoaded ? settings : DEFAULT_SETTINGS}
        onClose={() => setSettingsOpen(false)}
        onChange={handleSettingsChange}
      />
      <StatusBar
        uiLanguage={uiLanguage}
        language={effectiveLanguage}
        fileName={fileName}
        lineCount={lineCount}
        charCount={charCount}
        cursorLine={cursorLine}
        cursorColumn={cursorColumn}
        statusText={statusText}
        lastCopyTime={lastCopyTime}
        hasError={Boolean(error)}
        onShowError={() => setErrorOpen(true)}
      />
    </div>
  );
}
