/// <reference types="vite/client" />

import type { FormatterInput, FormatterOutput, WordHtmlResult } from '@shared/formatter';
import type { AppSettings, PersistedSession } from '@shared/settings';

type CodeWordFileFilter = {
  name: string;
  extensions: string[];
};

type CodeWordApi = {
  formatCode(input: FormatterInput): Promise<FormatterOutput>;
  copyRichText(result: WordHtmlResult): Promise<void>;
  copyPlainText(text: string): Promise<void>;
  copyHtmlSource(html: string): Promise<void>;
  openFile(): Promise<{ canceled: boolean; filePath?: string; fileName?: string; content?: string }>;
  saveFile(input: { content: string; defaultPath?: string; filters?: CodeWordFileFilter[] }): Promise<{ canceled: boolean; filePath?: string }>;
  loadSettings(): Promise<AppSettings>;
  saveSettings(settings: AppSettings): Promise<AppSettings>;
  loadSession(): Promise<PersistedSession>;
  saveSession(session: PersistedSession): Promise<PersistedSession>;
  getAppInfo(): Promise<{ version: string; settingsPath: string; userDataPath: string }>;
  setUiTheme(theme: 'light' | 'dark'): Promise<void>;
  onMenuAction(listener: (action: string) => void): () => void;
};

declare global {
  interface Window {
    codeword: CodeWordApi;
  }
}
