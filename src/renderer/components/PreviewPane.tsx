import { useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { WordHtmlResult } from '@shared/formatter';
import type { SupportedLanguage } from '@shared/languages';
import type { AppSettings, DisplayLanguage } from '@shared/settings';
import { PREVIEW_THEME_BY_ID } from '@shared/themes';
import { highlightCodeToHtml } from '@renderer/services/highlighter/shikiHighlighter';
import { extractWordHtmlFragment } from '@renderer/services/clipboard/wordHtmlBuilder';
import { buildWordResultFromPreview } from '@renderer/services/clipboard/previewWordResult';
import { t } from '@renderer/services/i18n';

type Props = {
  code: string;
  language: SupportedLanguage;
  settings: AppSettings;
  uiLanguage: DisplayLanguage;
  onReady: (result: WordHtmlResult) => void;
};

const LARGE_FILE_BYTES = 1024 * 1024;

export function PreviewPane({ code, language, settings, uiLanguage, onReady }: Props) {
  const [fragmentHtml, setFragmentHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [manualRefreshNeeded, setManualRefreshNeeded] = useState(false);
  const appearance = settings.appearance;
  const theme = PREVIEW_THEME_BY_ID[appearance.previewTheme] ?? PREVIEW_THEME_BY_ID['github-light'];

  const isLarge = useMemo(() => new Blob([code]).size > LARGE_FILE_BYTES, [code]);

  const renderPreview = async (cancelled?: () => boolean) => {
    setLoading(true);
    try {
      const highlightedHtml = await highlightCodeToHtml(code, language, appearance.previewTheme);
      if (cancelled?.()) {
        return;
      }
      const result = buildWordResultFromPreview(code, language, settings, highlightedHtml);
      setFragmentHtml(extractWordHtmlFragment(result.html));
      onReady(result);
      setManualRefreshNeeded(false);
    } finally {
      if (!cancelled?.()) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    let cancelled = false;
    if (settings.advanced.largeFilePerformanceMode && isLarge) {
      setManualRefreshNeeded(true);
      return;
    }
    const timer = window.setTimeout(() => {
      void renderPreview(() => cancelled);
    }, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [code, language, settings]);

  return (
    <section className="pane preview-pane">
      <div className="pane-header">
        <div>
          <strong>{t(uiLanguage, 'pane.preview')}</strong>
          <span>{loading ? t(uiLanguage, 'pane.previewLoading') : manualRefreshNeeded ? t(uiLanguage, 'pane.previewManual') : t(uiLanguage, 'pane.previewIdle')}</span>
        </div>
        {manualRefreshNeeded ? (
          <button className="secondary-button" type="button" onClick={() => void renderPreview()} title={t(uiLanguage, 'pane.previewRefresh')}>
            <RefreshCw size={15} />
            {t(uiLanguage, 'pane.previewRefresh')}
          </button>
        ) : null}
      </div>
      <div
        className="preview-stage"
        style={{
          background: theme.background,
          color: theme.foreground
        }}
      >
        {code ? (
          <div
            className={appearance.wrapLines ? 'word-preview wrap' : 'word-preview'}
            dangerouslySetInnerHTML={{ __html: fragmentHtml }}
          />
        ) : (
          <div className="empty-preview">{t(uiLanguage, 'pane.previewEmpty')}</div>
        )}
      </div>
    </section>
  );
}
