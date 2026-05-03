import { create } from 'zustand';
import { DEFAULT_SETTINGS, mergeSettings, type AppSettings } from '@shared/settings';

type SettingsStore = {
  settings: AppSettings;
  loaded: boolean;
  load: () => Promise<void>;
  setSettings: (settings: AppSettings) => Promise<void>;
  updateSettings: (recipe: (settings: AppSettings) => AppSettings) => Promise<void>;
};

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  loaded: false,
  async load() {
    const settings = await window.codeword.loadSettings();
    set({ settings: mergeSettings(settings), loaded: true });
  },
  async setSettings(settings) {
    const saved = await window.codeword.saveSettings(mergeSettings(settings));
    set({ settings: saved });
  },
  async updateSettings(recipe) {
    const next = recipe(get().settings);
    const saved = await window.codeword.saveSettings(mergeSettings(next));
    set({ settings: saved });
  }
}));
