import { Check, Copy, Eraser, FolderOpen, Save, Settings, Wand2 } from 'lucide-react';
import { LANGUAGE_DEFINITIONS, type SupportedLanguage } from '@shared/languages';
import { PREVIEW_THEMES, type PreviewThemeId } from '@shared/themes';
import { FONT_OPTIONS, FONT_SIZE_OPTIONS, type DisplayLanguage } from '@shared/settings';
import { getSupportedLanguageLabel, t } from '@renderer/services/i18n';

type Props = {
  uiLanguage: DisplayLanguage;
  language: SupportedLanguage;
  theme: PreviewThemeId;
  fontFamily: string;
  fontSize: number;
  showLineNumbers: boolean;
  formatting: boolean;
  copied: boolean;
  canFormat: boolean;
  onLanguageChange: (language: SupportedLanguage) => void;
  onThemeChange: (theme: PreviewThemeId) => void;
  onFontFamilyChange: (fontFamily: string) => void;
  onFontSizeChange: (fontSize: number) => void;
  onShowLineNumbersChange: (value: boolean) => void;
  onOpen: () => void;
  onSave: () => void;
  onFormat: () => void;
  onCopy: () => void;
  onClear: () => void;
  onSettings: () => void;
  settingsToggleAttribute?: string;
};

export function Toolbar(props: Props) {
  return (
    <header className="toolbar">
      <div className="toolbar-controls">
        <label className="control compact-control language-control">
          <span>{t(props.uiLanguage, 'toolbar.language')}</span>
          <select value={props.language} onChange={(event) => props.onLanguageChange(event.target.value as SupportedLanguage)}>
            {LANGUAGE_DEFINITIONS.map((language) => (
              <option value={language.id} key={language.id}>
                {getSupportedLanguageLabel(props.uiLanguage, language.id, language.label)}
              </option>
            ))}
          </select>
        </label>

        <label className="control compact-control theme-control">
          <span>{t(props.uiLanguage, 'toolbar.theme')}</span>
          <select value={props.theme} onChange={(event) => props.onThemeChange(event.target.value as PreviewThemeId)}>
            {PREVIEW_THEMES.map((theme) => (
              <option value={theme.id} key={theme.id}>
                {theme.label}
              </option>
            ))}
          </select>
        </label>

        <label className="control font-control compact-control">
          <span>{t(props.uiLanguage, 'toolbar.font')}</span>
          <select value={props.fontFamily} onChange={(event) => props.onFontFamilyChange(event.target.value)}>
            {FONT_OPTIONS.map((font) => (
              <option value={font} key={font}>
                {font.replace(/"/g, '')}
              </option>
            ))}
          </select>
        </label>

        <label className="control small-control compact-control">
          <span>{t(props.uiLanguage, 'toolbar.fontSize')}</span>
          <input
            type="number"
            min={6}
            max={96}
            step={0.5}
            list="font-size-options"
            value={props.fontSize}
            onChange={(event) => props.onFontSizeChange(Number(event.target.value))}
          />
          <datalist id="font-size-options">
            {FONT_SIZE_OPTIONS.map((size) => (
              <option value={size} key={size} />
            ))}
          </datalist>
        </label>

        <label className="check-control" title={t(props.uiLanguage, 'toolbar.lineNumbers')}>
          <input type="checkbox" checked={props.showLineNumbers} onChange={(event) => props.onShowLineNumbersChange(event.target.checked)} />
          <span>{t(props.uiLanguage, 'toolbar.lineNumbers')}</span>
        </label>
      </div>

      <div className="toolbar-actions">
        <button className="icon-button" type="button" onClick={props.onOpen} title={t(props.uiLanguage, 'toolbar.open')}>
          <FolderOpen size={17} />
        </button>
        <button className="icon-button" type="button" onClick={props.onSave} title={t(props.uiLanguage, 'toolbar.save')}>
          <Save size={17} />
        </button>
        <button
          className="secondary-button"
          type="button"
          disabled={props.formatting || !props.canFormat}
          onClick={props.onFormat}
          title={props.canFormat ? t(props.uiLanguage, 'toolbar.format') : t(props.uiLanguage, 'toolbar.highlightOnly')}
        >
          <Wand2 size={16} />
          {props.formatting ? t(props.uiLanguage, 'toolbar.formatting') : props.canFormat ? t(props.uiLanguage, 'toolbar.format') : t(props.uiLanguage, 'toolbar.highlightOnly')}
        </button>
        <button className="primary-button" type="button" onClick={props.onCopy} title={t(props.uiLanguage, 'toolbar.copyToWord')}>
          {props.copied ? <Check size={17} /> : <Copy size={17} />}
          {props.copied ? t(props.uiLanguage, 'toolbar.copied') : t(props.uiLanguage, 'toolbar.copyToWord')}
        </button>
        <button className="icon-button" type="button" onClick={props.onClear} title={t(props.uiLanguage, 'toolbar.clear')}>
          <Eraser size={17} />
        </button>
        <button
          className="icon-button"
          type="button"
          onClick={props.onSettings}
          title={t(props.uiLanguage, 'toolbar.settings')}
          data-settings-toggle={props.settingsToggleAttribute}
        >
          <Settings size={17} />
        </button>
      </div>
    </header>
  );
}
