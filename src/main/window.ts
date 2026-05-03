import { BrowserWindow, app, screen } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { getAppIconPath } from './resources';

export type SavedWindowBounds = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  isMaximized?: boolean;
};

const MIN_WIDTH = 900;
const MIN_HEIGHT = 620;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function getWindowStatePath() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function loadWindowState(): SavedWindowBounds | undefined {
  try {
    const filePath = getWindowStatePath();
    if (!fs.existsSync(filePath)) {
      return undefined;
    }
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as SavedWindowBounds;
  } catch {
    return undefined;
  }
}

function saveWindowState(window: BrowserWindow) {
  if (window.isDestroyed()) {
    return;
  }
  const state = window.isMaximized()
    ? { ...window.getNormalBounds(), isMaximized: true }
    : { ...window.getBounds(), isMaximized: false };

  fs.mkdirSync(path.dirname(getWindowStatePath()), { recursive: true });
  fs.writeFileSync(getWindowStatePath(), JSON.stringify(state, null, 2), 'utf8');
}

function isWithinAnyDisplay(bounds: Required<Pick<SavedWindowBounds, 'x' | 'y' | 'width' | 'height'>>) {
  return screen.getAllDisplays().some((display) => {
    const area = display.workArea;
    const centerX = bounds.x + bounds.width / 2;
    const centerY = bounds.y + bounds.height / 2;
    return centerX >= area.x && centerX <= area.x + area.width && centerY >= area.y && centerY <= area.y + area.height;
  });
}

function getInitialBounds(): Electron.Rectangle {
  const primary = screen.getPrimaryDisplay().workArea;
  const maxWidth = Math.max(MIN_WIDTH, primary.width - 80);
  const maxHeight = Math.max(MIN_HEIGHT, primary.height - 80);
  const width = Math.floor(clamp(primary.width * 0.78, Math.min(1000, maxWidth), maxWidth));
  const height = Math.floor(clamp(primary.height * 0.82, Math.min(680, maxHeight), maxHeight));
  const saved = loadWindowState();

  if (
    saved?.x !== undefined &&
    saved.y !== undefined &&
    saved.width !== undefined &&
    saved.height !== undefined &&
    saved.width >= MIN_WIDTH &&
    saved.height >= MIN_HEIGHT &&
    isWithinAnyDisplay({ x: saved.x, y: saved.y, width: saved.width, height: saved.height })
  ) {
    return {
      x: saved.x,
      y: saved.y,
      width: saved.width,
      height: saved.height
    };
  }

  return {
    x: Math.floor(primary.x + (primary.width - width) / 2),
    y: Math.floor(primary.y + (primary.height - height) / 2),
    width,
    height
  };
}

export function createMainWindow(isDark = false) {
  const bounds = getInitialBounds();
  const window = new BrowserWindow({
    ...bounds,
    minWidth: MIN_WIDTH,
    minHeight: MIN_HEIGHT,
    center: true,
    show: false,
    backgroundColor: isDark ? '#101722' : '#f7f8fb',
    title: 'CodeToWord',
    icon: getAppIconPath(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  const saved = loadWindowState();
  if (saved?.isMaximized) {
    window.maximize();
  }

  window.once('ready-to-show', () => {
    window.show();
  });

  window.on('close', () => saveWindowState(window));

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    void window.loadURL(devServerUrl);
  } else {
    void window.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  return window;
}
