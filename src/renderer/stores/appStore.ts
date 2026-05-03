import { create } from 'zustand';
import type { FormatterError } from '@shared/formatter';
import type { SupportedLanguage } from '@shared/languages';

export type AppStatus = 'idle' | 'formatting' | 'formatted' | 'copying' | 'copied' | 'error';

type AppStore = {
  code: string;
  fileName?: string;
  selectedLanguage: SupportedLanguage;
  detectedLanguage: SupportedLanguage;
  cursorLine: number;
  cursorColumn: number;
  status: AppStatus;
  statusText: string;
  lastCopyTime?: string;
  error?: FormatterError | { message: string; rawError?: string };
  setCode: (code: string) => void;
  setFile: (fileName: string | undefined, code: string) => void;
  setSelectedLanguage: (language: SupportedLanguage) => void;
  setDetectedLanguage: (language: SupportedLanguage) => void;
  setCursor: (line: number, column: number) => void;
  setStatus: (status: AppStatus, statusText?: string) => void;
  setError: (error?: AppStore['error']) => void;
  setLastCopyTime: (value?: string) => void;
};

export const useAppStore = create<AppStore>((set) => ({
  code: '',
  selectedLanguage: 'auto',
  detectedLanguage: 'plaintext',
  cursorLine: 1,
  cursorColumn: 1,
  status: 'idle',
  statusText: 'Ready',
  setCode: (code) => set({ code }),
  setFile: (fileName, code) => set({ fileName, code }),
  setSelectedLanguage: (selectedLanguage) => set({ selectedLanguage }),
  setDetectedLanguage: (detectedLanguage) => set({ detectedLanguage }),
  setCursor: (cursorLine, cursorColumn) => set({ cursorLine, cursorColumn }),
  setStatus: (status, statusText) => set({ status, statusText: statusText ?? status }),
  setError: (error) => set({ error, status: error ? 'error' : 'idle', statusText: error?.message ?? 'Ready' }),
  setLastCopyTime: (lastCopyTime) => set({ lastCopyTime })
}));
