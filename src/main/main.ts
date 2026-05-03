import { BrowserWindow, app, ipcMain, nativeTheme } from 'electron';
import { createMainWindow } from './window';
import { installAppMenu } from './menu';
import { copyHtmlSourceToClipboard, copyPlainTextToClipboard, copyRichTextToClipboard } from './clipboard';
import { openCodeFile, saveCodeFile, type SaveFileInput } from './file-dialog';
import { formatCode } from './formatter-process';
import { SettingsStore } from './settings-store';
import type { FormatterInput, WordHtmlResult } from '../shared/formatter';
import type { AppSettings, PersistedSession } from '../shared/settings';

let mainWindow: BrowserWindow | undefined;
const settingsStore = new SettingsStore();

function applyUiTheme(theme: 'light' | 'dark' | 'system') {
  nativeTheme.themeSource = theme;
  const isDark = nativeTheme.shouldUseDarkColors;
  BrowserWindow.getAllWindows().forEach((window) => {
    window.setBackgroundColor(isDark ? '#101722' : '#f7f8fb');
  });
}

function getFocusedOrMainWindow() {
  const focused = BrowserWindow.getFocusedWindow();
  if (focused) {
    return focused;
  }
  if (mainWindow && !mainWindow.isDestroyed()) {
    return mainWindow;
  }
  throw new Error('No application window is available.');
}

function registerIpcHandlers() {
  ipcMain.handle('formatter:format', async (_event, input: FormatterInput) => {
    try {
      return { ok: true, value: await formatCode(input) };
    } catch (error) {
      return { ok: false, error };
    }
  });
  ipcMain.handle('clipboard:copy-rich-text', async (_event, result: WordHtmlResult) => copyRichTextToClipboard(result));
  ipcMain.handle('clipboard:copy-plain-text', async (_event, text: string) => copyPlainTextToClipboard(text));
  ipcMain.handle('clipboard:copy-html-source', async (_event, html: string) => copyHtmlSourceToClipboard(html));
  ipcMain.handle('file:open', async () => openCodeFile(getFocusedOrMainWindow()));
  ipcMain.handle('file:save', async (_event, input: SaveFileInput) => saveCodeFile(getFocusedOrMainWindow(), input));
  ipcMain.handle('settings:load', async () => settingsStore.loadSettings());
  ipcMain.handle('settings:save', async (_event, settings: AppSettings) => {
    const saved = settingsStore.saveSettings(settings);
    installAppMenu(saved.advanced.displayLanguage);
    applyUiTheme(saved.appearance.uiTheme);
    return saved;
  });
  ipcMain.handle('session:load', async () => settingsStore.loadSession());
  ipcMain.handle('session:save', async (_event, session: PersistedSession) => settingsStore.saveSession(session));
  ipcMain.handle('app:info', async () => ({
    version: app.getVersion(),
    settingsPath: settingsStore.getSettingsPath(),
    userDataPath: app.getPath('userData')
  }));
  ipcMain.handle('app:set-ui-theme', async (_event, theme: 'light' | 'dark') => {
    applyUiTheme(theme);
  });
}

void app.whenReady().then(() => {
  app.setName('CodeToWord');
  const initialSettings = settingsStore.loadSettings();
  applyUiTheme(initialSettings.appearance.uiTheme);
  registerIpcHandlers();
  installAppMenu(initialSettings.advanced.displayLanguage);
  mainWindow = createMainWindow(nativeTheme.shouldUseDarkColors);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createMainWindow(nativeTheme.shouldUseDarkColors);
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
