import { contextBridge, ipcRenderer } from 'electron';
import type { FormatterInput, FormatterOutput, WordHtmlResult } from '../shared/formatter';
import type { AppSettings, PersistedSession } from '../shared/settings';

type Listener = (action: string) => void;

const api = {
  formatCode(input: FormatterInput): Promise<FormatterOutput> {
    return ipcRenderer.invoke('formatter:format', input).then((result) => {
      if (result?.ok) {
        return result.value as FormatterOutput;
      }
      throw result?.error ?? new Error('Formatter failed.');
    });
  },
  copyRichText(result: WordHtmlResult): Promise<void> {
    return ipcRenderer.invoke('clipboard:copy-rich-text', result);
  },
  copyPlainText(text: string): Promise<void> {
    return ipcRenderer.invoke('clipboard:copy-plain-text', text);
  },
  copyHtmlSource(html: string): Promise<void> {
    return ipcRenderer.invoke('clipboard:copy-html-source', html);
  },
  openFile() {
    return ipcRenderer.invoke('file:open');
  },
  saveFile(input: { content: string; defaultPath?: string; filters?: Electron.FileFilter[] }) {
    return ipcRenderer.invoke('file:save', input);
  },
  loadSettings(): Promise<AppSettings> {
    return ipcRenderer.invoke('settings:load');
  },
  saveSettings(settings: AppSettings): Promise<AppSettings> {
    return ipcRenderer.invoke('settings:save', settings);
  },
  loadSession(): Promise<PersistedSession> {
    return ipcRenderer.invoke('session:load');
  },
  saveSession(session: PersistedSession): Promise<PersistedSession> {
    return ipcRenderer.invoke('session:save', session);
  },
  getAppInfo(): Promise<{ version: string; settingsPath: string; userDataPath: string }> {
    return ipcRenderer.invoke('app:info');
  },
  setUiTheme(theme: 'light' | 'dark'): Promise<void> {
    return ipcRenderer.invoke('app:set-ui-theme', theme);
  },
  onMenuAction(listener: Listener) {
    const wrapped = (_event: Electron.IpcRendererEvent, action: string) => listener(action);
    ipcRenderer.on('menu-action', wrapped);
    return () => ipcRenderer.removeListener('menu-action', wrapped);
  }
};

contextBridge.exposeInMainWorld('codeword', api);

export type CodeWordApi = typeof api;
