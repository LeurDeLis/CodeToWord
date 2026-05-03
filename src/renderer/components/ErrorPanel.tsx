import { X } from 'lucide-react';
import type { FormatterError } from '@shared/formatter';
import type { DisplayLanguage } from '@shared/settings';
import { t } from '@renderer/services/i18n';

type ErrorLike = FormatterError | { message: string; rawError?: string };

type Props = {
  uiLanguage: DisplayLanguage;
  error?: ErrorLike;
  open: boolean;
  onClose: () => void;
};

export function ErrorPanel({ error, open, onClose, uiLanguage }: Props) {
  if (!open || !error) {
    return null;
  }

  const formatterName = 'formatterName' in error ? error.formatterName : undefined;
  const line = 'line' in error ? error.line : undefined;
  const column = 'column' in error ? error.column : undefined;

  return (
    <section className="error-panel">
      <div className="error-header">
        <strong>{t(uiLanguage, 'error.title')}</strong>
        <button className="icon-button compact" type="button" onClick={onClose} title={t(uiLanguage, 'error.close')}>
          <X size={16} />
        </button>
      </div>
      <p>{error.message}</p>
      <div className="error-meta">
        {formatterName ? <span>{t(uiLanguage, 'error.tool')}: {formatterName}</span> : null}
        {line ? <span>{t(uiLanguage, 'error.position')}: {line}:{column ?? 1}</span> : null}
      </div>
      {error.rawError ? <pre>{error.rawError}</pre> : null}
    </section>
  );
}
