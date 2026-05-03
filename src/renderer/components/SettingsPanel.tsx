import { X } from 'lucide-react';
import type { AppSettings, ClangStyle, CopyMode, PythonFormatter, UiTheme } from '@shared/settings';
import { FONT_OPTIONS, FONT_SIZE_OPTIONS } from '@shared/settings';
import { PREVIEW_THEMES, type PreviewThemeId } from '@shared/themes';
import { getCopyModeLabel, getDisplayLanguageLabel, getUiThemeLabel, t } from '@renderer/services/i18n';

type Props = {
  open: boolean;
  settings: AppSettings;
  onClose: () => void;
  onChange: (settings: AppSettings) => void;
};

function numberValue(value: string, fallback: number) {
  const next = Number(value);
  return Number.isFinite(next) ? next : fallback;
}

export function SettingsPanel({ open, settings, onClose, onChange }: Props) {
  const update = (recipe: (draft: AppSettings) => AppSettings) => {
    onChange(recipe(settings));
  };
  const uiLanguage = settings.advanced.displayLanguage;

  return (
    <aside className={open ? 'settings-panel open' : 'settings-panel'} aria-hidden={!open}>
      <div className="settings-header">
        <strong>{t(uiLanguage, 'settings.title')}</strong>
        <button className="icon-button compact" type="button" onClick={onClose} title={t(uiLanguage, 'toolbar.settings')}>
          <X size={16} />
        </button>
      </div>

      <div className="settings-content">
        <section>
          <h2>{t(uiLanguage, 'settings.appearance')}</h2>
          <label>
            <span>{t(uiLanguage, 'settings.displayLanguage')}</span>
            <select
              value={settings.advanced.displayLanguage}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  advanced: { ...draft.advanced, displayLanguage: event.target.value as AppSettings['advanced']['displayLanguage'] }
                }))
              }
            >
              <option value="zh-CN">{getDisplayLanguageLabel(uiLanguage, 'zh-CN')}</option>
              <option value="en-US">{getDisplayLanguageLabel(uiLanguage, 'en-US')}</option>
            </select>
          </label>
          <label>
            <span>{t(uiLanguage, 'settings.appTheme')}</span>
            <select
              value={settings.appearance.uiTheme}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  appearance: { ...draft.appearance, uiTheme: event.target.value as UiTheme }
                }))
              }
            >
              <option value="light">{getUiThemeLabel(uiLanguage, 'light')}</option>
              <option value="dark">{getUiThemeLabel(uiLanguage, 'dark')}</option>
              <option value="system">{getUiThemeLabel(uiLanguage, 'system')}</option>
            </select>
          </label>
          <label>
            <span>{t(uiLanguage, 'settings.previewTheme')}</span>
            <select
              value={settings.appearance.previewTheme}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  appearance: { ...draft.appearance, previewTheme: event.target.value as PreviewThemeId }
                }))
              }
            >
              {PREVIEW_THEMES.map((theme) => (
                <option value={theme.id} key={theme.id}>
                  {theme.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>{t(uiLanguage, 'settings.font')}</span>
            <select
              value={settings.appearance.fontFamily}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  appearance: { ...draft.appearance, fontFamily: event.target.value }
                }))
              }
            >
              {FONT_OPTIONS.map((font) => (
                <option value={font} key={font}>
                  {font.replace(/"/g, '')}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>{t(uiLanguage, 'settings.fontSize')}</span>
            <input
              type="number"
              min={6}
              max={96}
              step={0.5}
              list="settings-font-sizes"
              value={settings.appearance.fontSize}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  appearance: { ...draft.appearance, fontSize: numberValue(event.target.value, draft.appearance.fontSize) }
                }))
              }
            />
            <datalist id="settings-font-sizes">
              {FONT_SIZE_OPTIONS.map((size) => (
                <option value={size} key={size} />
              ))}
            </datalist>
          </label>
          <label>
            <span>{t(uiLanguage, 'settings.lineHeight')}</span>
            <input
              type="number"
              min={1}
              max={3}
              step={0.05}
              value={settings.appearance.lineHeight}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  appearance: { ...draft.appearance, lineHeight: numberValue(event.target.value, draft.appearance.lineHeight) }
                }))
              }
            />
          </label>
          <div className="settings-grid">
            <label>
              <input
                type="checkbox"
                checked={settings.appearance.showLineNumbers}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    appearance: { ...draft.appearance, showLineNumbers: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.showLineNumbers')}</span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={settings.appearance.wrapLines}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    appearance: { ...draft.appearance, wrapLines: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.wrapLines')}</span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={settings.appearance.includeBackground}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    appearance: { ...draft.appearance, includeBackground: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.background')}</span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={settings.appearance.includeBorder}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    appearance: { ...draft.appearance, includeBorder: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.border')}</span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={settings.appearance.showLineNumberBackground}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    appearance: { ...draft.appearance, showLineNumberBackground: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.lineNumberBackground')}</span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={settings.appearance.convertTabsToSpaces}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    appearance: { ...draft.appearance, convertTabsToSpaces: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.convertTabs')}</span>
            </label>
          </div>
          <label>
            <span>{t(uiLanguage, 'settings.borderRadius')}</span>
            <input
              type="number"
              min={0}
              max={24}
              value={settings.appearance.borderRadius}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  appearance: { ...draft.appearance, borderRadius: numberValue(event.target.value, draft.appearance.borderRadius) }
                }))
              }
            />
          </label>
          <label>
            <span>{t(uiLanguage, 'settings.padding')}</span>
            <input
              type="number"
              min={0}
              max={64}
              value={settings.appearance.padding}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  appearance: { ...draft.appearance, padding: numberValue(event.target.value, draft.appearance.padding) }
                }))
              }
            />
          </label>
          <label>
            <span>{t(uiLanguage, 'settings.tabSize')}</span>
            <input
              type="number"
              min={1}
              max={12}
              value={settings.appearance.tabSize}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  appearance: { ...draft.appearance, tabSize: numberValue(event.target.value, draft.appearance.tabSize) }
                }))
              }
            />
          </label>
        </section>

        <section>
          <h2>{t(uiLanguage, 'settings.formatting')}</h2>
          <label>
            <span>{t(uiLanguage, 'settings.printWidth')}</span>
            <input
              type="number"
              min={20}
              max={240}
              value={settings.formatting.printWidth}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  formatting: { ...draft.formatting, printWidth: numberValue(event.target.value, draft.formatting.printWidth) }
                }))
              }
            />
          </label>
          <label>
            <span>{t(uiLanguage, 'settings.tabWidth')}</span>
            <input
              type="number"
              min={1}
              max={12}
              value={settings.formatting.tabWidth}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  formatting: { ...draft.formatting, tabWidth: numberValue(event.target.value, draft.formatting.tabWidth) }
                }))
              }
            />
          </label>
          <label>
            <span>{t(uiLanguage, 'settings.clangStyle')}</span>
            <select
              value={settings.formatting.clangStyle}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  formatting: { ...draft.formatting, clangStyle: event.target.value as ClangStyle }
                }))
              }
            >
              <option value="LLVM">LLVM</option>
              <option value="Google">Google</option>
              <option value="Chromium">Chromium</option>
              <option value="Mozilla">Mozilla</option>
              <option value="WebKit">WebKit</option>
              <option value="Microsoft">Microsoft</option>
              <option value="file">{uiLanguage === 'en-US' ? 'Custom .clang-format' : '自定义 .clang-format'}</option>
            </select>
          </label>
          <label>
            <span>{t(uiLanguage, 'settings.pythonFormatter')}</span>
            <select
              value={settings.formatting.pythonFormatter}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  formatting: { ...draft.formatting, pythonFormatter: event.target.value as PythonFormatter }
                }))
              }
            >
              <option value="ruff">ruff format</option>
              <option value="black">Black</option>
            </select>
          </label>
          <div className="settings-grid">
            <label>
              <input
                type="checkbox"
                checked={settings.formatting.pythonAutoFixIndentation}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    formatting: { ...draft.formatting, pythonAutoFixIndentation: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.pythonAutoFixIndentation')}</span>
            </label>
            <label>
              <span>{t(uiLanguage, 'settings.pythonIndentSize')}</span>
              <input
                type="number"
                min={2}
                max={8}
                value={settings.formatting.pythonIndentSize}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    formatting: { ...draft.formatting, pythonIndentSize: numberValue(event.target.value, draft.formatting.pythonIndentSize) }
                  }))
                }
              />
            </label>
          </div>
          <label>
            <span>{t(uiLanguage, 'settings.timeoutMs')}</span>
            <input
              type="number"
              min={1000}
              max={60000}
              step={500}
              value={settings.formatting.timeoutMs}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  formatting: { ...draft.formatting, timeoutMs: numberValue(event.target.value, draft.formatting.timeoutMs) }
                }))
              }
            />
          </label>
        </section>

        <section>
          <h2>{t(uiLanguage, 'settings.copy')}</h2>
          <label>
            <span>{t(uiLanguage, 'settings.defaultCopyMode')}</span>
            <select
              value={settings.copy.defaultMode}
              onChange={(event) =>
                update((draft) => ({
                  ...draft,
                  copy: { ...draft.copy, defaultMode: event.target.value as CopyMode }
                }))
              }
            >
              <option value="rich-html">{getCopyModeLabel(uiLanguage, 'rich-html')}</option>
              <option value="plain-text">{getCopyModeLabel(uiLanguage, 'plain-text')}</option>
              <option value="html-source">{getCopyModeLabel(uiLanguage, 'html-source')}</option>
              <option value="markdown">{getCopyModeLabel(uiLanguage, 'markdown')}</option>
            </select>
          </label>
          <div className="settings-grid">
            <label>
              <input
                type="checkbox"
                checked={settings.copy.includeLineNumbers}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    copy: { ...draft.copy, includeLineNumbers: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.copyLineNumbers')}</span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={settings.copy.wordCompatibleHtml}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    copy: { ...draft.copy, wordCompatibleHtml: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.wordCompatibleHtml')}</span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={settings.copy.preserveEmptyLines}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    copy: { ...draft.copy, preserveEmptyLines: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.preserveEmptyLines')}</span>
            </label>
          </div>
        </section>

        <section>
          <h2>{t(uiLanguage, 'settings.advanced')}</h2>
          <div className="settings-grid">
            <label>
              <input
                type="checkbox"
                checked={settings.advanced.autoDetectLanguage}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    advanced: { ...draft.advanced, autoDetectLanguage: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.autoDetectLanguage')}</span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={settings.formatting.autoFormatOnPaste}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    formatting: { ...draft.formatting, autoFormatOnPaste: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.autoFormatOnPaste')}</span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={settings.advanced.restoreLastContent}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    advanced: { ...draft.advanced, restoreLastContent: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.restoreLastContent')}</span>
            </label>
            <label>
              <input
                type="checkbox"
                checked={settings.advanced.largeFilePerformanceMode}
                onChange={(event) =>
                  update((draft) => ({
                    ...draft,
                    advanced: { ...draft.advanced, largeFilePerformanceMode: event.target.checked }
                  }))
                }
              />
              <span>{t(uiLanguage, 'settings.largeFilePerformanceMode')}</span>
            </label>
          </div>
        </section>
      </div>
    </aside>
  );
}
