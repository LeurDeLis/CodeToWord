import { AlertCircle } from 'lucide-react';
import { getLanguageLabel, type SupportedLanguage } from '@shared/languages';
import type { DisplayLanguage } from '@shared/settings';
import { t } from '@renderer/services/i18n';

type Props = {
  uiLanguage: DisplayLanguage;
  language: SupportedLanguage;
  fileName?: string;
  lineCount: number;
  charCount: number;
  cursorLine: number;
  cursorColumn: number;
  statusText: string;
  lastCopyTime?: string;
  hasError: boolean;
  onShowError: () => void;
};

export function StatusBar(props: Props) {
  return (
    <footer className="statusbar">
      <span>{getLanguageLabel(props.language)}</span>
      <span>{props.fileName ?? t(props.uiLanguage, 'status.untitled')}</span>
      <span>{props.lineCount} {t(props.uiLanguage, 'status.lines')}</span>
      <span>{props.charCount} {t(props.uiLanguage, 'status.characters')}</span>
      <span>
        Ln {props.cursorLine}, Col {props.cursorColumn}
      </span>
      <span>{props.statusText}</span>
      {props.lastCopyTime ? <span>{t(props.uiLanguage, 'status.lastCopied')} {props.lastCopyTime}</span> : null}
      {props.hasError ? (
        <button className="status-error" type="button" onClick={props.onShowError}>
          <AlertCircle size={14} />
          {t(props.uiLanguage, 'status.errorDetails')}
        </button>
      ) : null}
    </footer>
  );
}
