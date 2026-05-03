import { app } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_SETTINGS, mergeSettings, type AppSettings, type PersistedSession } from '../shared/settings';

type DiskState = {
  settings?: Partial<AppSettings>;
  session?: PersistedSession;
};

function ensureDir(filePath: string) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function safeReadJson<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) {
      return fallback;
    }
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

function writeJson(filePath: string, value: unknown) {
  ensureDir(filePath);
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf8');
}

export class SettingsStore {
  private filePath?: string;

  private getFilePath() {
    this.filePath ??= path.join(app.getPath('userData'), 'settings.json');
    return this.filePath;
  }

  loadSettings(): AppSettings {
    const state = safeReadJson<DiskState>(this.getFilePath(), {});
    return mergeSettings(state.settings);
  }

  saveSettings(settings: AppSettings): AppSettings {
    const filePath = this.getFilePath();
    const state = safeReadJson<DiskState>(filePath, {});
    const merged = mergeSettings(settings);
    writeJson(filePath, { ...state, settings: merged });
    return merged;
  }

  loadSession(): PersistedSession {
    const state = safeReadJson<DiskState>(this.getFilePath(), {});
    return {
      lastContent: state.session?.lastContent ?? '',
      lastFileName: state.session?.lastFileName
    };
  }

  saveSession(session: PersistedSession): PersistedSession {
    const filePath = this.getFilePath();
    const state = safeReadJson<DiskState>(filePath, {});
    const safeSession: PersistedSession = {
      lastContent: session.lastContent,
      lastFileName: session.lastFileName
    };
    writeJson(filePath, { ...state, session: safeSession });
    return safeSession;
  }

  getSettingsPath(): string {
    return this.getFilePath();
  }
}

export function getDefaultSettings(): AppSettings {
  return DEFAULT_SETTINGS;
}
