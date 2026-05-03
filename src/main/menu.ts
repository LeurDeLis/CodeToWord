import { BrowserWindow, Menu, app, shell } from 'electron';
import fs from 'node:fs';
import type { DisplayLanguage } from '../shared/settings';
import { getAppIconPath } from './resources';

const APP_RELEASE_DATE = '2026-05-03';
const APP_AUTHOR = 'LeurDeLis';
const OPEN_SOURCE_URL = 'https://github.com/LeurDeLis/CodeToWord';

function send(action: string) {
  const window = BrowserWindow.getFocusedWindow();
  window?.webContents.send('menu-action', action);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAppIconDataUrl(iconPath: string) {
  try {
    return `data:image/png;base64,${fs.readFileSync(iconPath).toString('base64')}`;
  } catch {
    return '';
  }
}

function buildAboutHtml(language: DisplayLanguage, iconUrl: string) {
  const isEnglish = language === 'en-US';
  const title = isEnglish ? 'About' : '关于本软件';
  const okText = isEnglish ? 'OK' : '确定';
  const linkText = isEnglish ? 'Open Source Link' : '打开开源链接';
  const labels = isEnglish
    ? {
        version: 'Version',
        releaseDate: 'Release date',
        author: 'Author',
        openSource: 'Open source'
      }
    : {
        version: '当前版本',
        releaseDate: '发布日期',
        author: '作者',
        openSource: '开源链接'
      };

  return `<!doctype html>
<html lang="${isEnglish ? 'en' : 'zh-CN'}">
  <head>
    <meta charset="utf-8" />
    <style>
      * {
        box-sizing: border-box;
      }

      html,
      body {
        width: 100%;
        height: 100%;
        margin: 0;
        overflow: hidden;
        background: transparent;
        color: #182033;
        font-family: "Segoe UI", "Microsoft YaHei", Arial, sans-serif;
      }

      body {
        display: grid;
        place-items: center;
        padding: 0;
      }

      .card {
        display: grid;
        grid-template-rows: auto minmax(0, 1fr) auto;
        width: 100%;
        height: 100%;
        overflow: hidden;
        border: 1px solid rgba(148, 163, 184, 0.38);
        border-radius: 18px;
        background: rgba(255, 255, 255, 0.98);
        box-shadow: none;
      }

      .titlebar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 42px;
        padding: 0 15px;
        background: linear-gradient(180deg, #f8fbff 0%, #edf4fb 100%);
        border-bottom: 1px solid rgba(226, 232, 240, 0.78);
        user-select: none;
        -webkit-app-region: drag;
      }

      .titlebar span {
        font-size: 15px;
        font-weight: 600;
      }

      .close {
        display: grid;
        place-items: center;
        width: 30px;
        height: 30px;
        border: 0;
        border-radius: 999px;
        background: transparent;
        color: #334155;
        cursor: pointer;
        -webkit-app-region: no-drag;
      }

      .close:hover {
        background: #e2e8f0;
        color: #0f172a;
      }

      .content {
        display: grid;
        grid-template-columns: 56px minmax(0, 1fr);
        gap: 16px;
        min-height: 0;
        padding: 18px 24px 14px;
      }

      .app-icon {
        width: 56px;
        height: 56px;
        object-fit: contain;
      }

      h1 {
        margin: 0 0 9px;
        color: #003fb3;
        font-size: 24px;
        font-weight: 650;
        line-height: 1.05;
        letter-spacing: 0;
      }

      dl {
        display: grid;
        grid-template-columns: max-content minmax(0, 1fr);
        gap: 4px 10px;
        margin: 0;
        font-size: 14.5px;
        line-height: 1.24;
      }

      dt {
        color: #475569;
        font-weight: 600;
      }

      dd {
        min-width: 0;
        margin: 0;
        color: #111827;
        overflow-wrap: anywhere;
      }

      .link {
        color: #0a66d8;
        text-decoration: none;
      }

      .link:hover {
        text-decoration: underline;
      }

      .actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        padding: 10px 16px 12px;
        border-top: 1px solid rgba(226, 232, 240, 0.9);
        background: #f8fafc;
      }

      button,
      .button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 104px;
        height: 34px;
        border: 1px solid #cbd5e1;
        border-radius: 999px;
        padding: 0 16px;
        background: #ffffff;
        color: #0f172a;
        font: inherit;
        font-size: 14px;
        font-weight: 600;
        text-decoration: none;
        cursor: pointer;
      }

      button:hover,
      .button:hover {
        border-color: #94a3b8;
        background: #f1f5f9;
      }

      .primary {
        border-color: #1d4ed8;
        background: #1d4ed8;
        color: #ffffff;
      }

      .primary:hover {
        border-color: #1e40af;
        background: #1e40af;
      }
    </style>
  </head>
  <body>
    <section class="card" role="dialog" aria-labelledby="about-title">
      <div class="titlebar">
        <span>${escapeHtml(title)}</span>
        <button class="close" type="button" aria-label="Close" onclick="window.close()">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
          </svg>
        </button>
      </div>
      <div class="content">
        <img class="app-icon" src="${escapeHtml(iconUrl)}" alt="" aria-hidden="true" />
        <div>
          <h1 id="about-title">CodeToWord</h1>
          <dl>
            <dt>${escapeHtml(labels.version)}：</dt>
            <dd>${escapeHtml(app.getVersion())}</dd>
            <dt>${escapeHtml(labels.releaseDate)}：</dt>
            <dd>${escapeHtml(APP_RELEASE_DATE)}</dd>
            <dt>${escapeHtml(labels.author)}：</dt>
            <dd>${escapeHtml(APP_AUTHOR)}</dd>
            <dt>${escapeHtml(labels.openSource)}：</dt>
            <dd><a class="link" href="${escapeHtml(OPEN_SOURCE_URL)}" target="_blank" rel="noreferrer">${escapeHtml(OPEN_SOURCE_URL)}</a></dd>
          </dl>
        </div>
      </div>
      <div class="actions">
        <button class="primary" type="button" onclick="window.close()">${escapeHtml(okText)}</button>
        <a class="button" href="${escapeHtml(OPEN_SOURCE_URL)}" target="_blank" rel="noreferrer">${escapeHtml(linkText)}</a>
      </div>
    </section>
    <script>
      window.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          window.close();
        }
      });
    </script>
  </body>
</html>`;
}

function showAboutDialog(language: DisplayLanguage) {
  const parent = BrowserWindow.getFocusedWindow() ?? undefined;
  const iconPath = getAppIconPath();
  const iconUrl = getAppIconDataUrl(iconPath);
  const aboutWindow = new BrowserWindow({
    width: 496,
    height: 260,
    parent,
    modal: Boolean(parent),
    frame: false,
    transparent: true,
    resizable: false,
    maximizable: false,
    minimizable: false,
    show: false,
    hasShadow: false,
    backgroundColor: '#00000000',
    title: language === 'en-US' ? 'About CodeToWord' : '关于本软件',
    icon: iconPath,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  aboutWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url === OPEN_SOURCE_URL) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  aboutWindow.once('ready-to-show', () => {
    aboutWindow.show();
  });

  void aboutWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(buildAboutHtml(language, iconUrl))}`);
}

const MENU_TEXT = {
  'zh-CN': {
    file: '文件',
    open: '打开',
    save: '保存',
    settings: '设置',
    quit: '退出',
    edit: '编辑',
    undo: '撤销',
    redo: '重做',
    cut: '剪切',
    copy: '复制',
    paste: '粘贴',
    formatCode: '格式化代码',
    copyToWord: '复制到 Word',
    clear: '清空',
    view: '视图',
    reload: '重新加载',
    forceReload: '强制重新加载',
    toggleDevTools: '切换开发者工具',
    resetZoom: '重置缩放',
    zoomIn: '放大',
    zoomOut: '缩小',
    toggleFullscreen: '切换全屏',
    help: '帮助',
    about: '关于 CodeToWord'
  },
  'en-US': {
    file: 'File',
    open: 'Open',
    save: 'Save',
    settings: 'Settings',
    quit: 'Quit',
    edit: 'Edit',
    undo: 'Undo',
    redo: 'Redo',
    cut: 'Cut',
    copy: 'Copy',
    paste: 'Paste',
    formatCode: 'Format Code',
    copyToWord: 'Copy to Word',
    clear: 'Clear',
    view: 'View',
    reload: 'Reload',
    forceReload: 'Force Reload',
    toggleDevTools: 'Toggle Developer Tools',
    resetZoom: 'Reset Zoom',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    toggleFullscreen: 'Toggle Full Screen',
    help: 'Help',
    about: 'About CodeToWord'
  }
} satisfies Record<DisplayLanguage, Record<string, string>>;

export function installAppMenu(language: DisplayLanguage = 'zh-CN') {
  const text = MENU_TEXT[language] ?? MENU_TEXT['zh-CN'];
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: text.file,
      submenu: [
        { label: text.open, accelerator: 'Ctrl+O', click: () => send('open-file') },
        { label: text.save, accelerator: 'Ctrl+S', click: () => send('save-file') },
        { type: 'separator' },
        { label: text.settings, accelerator: 'Ctrl+,', click: () => send('open-settings') },
        { type: 'separator' },
        { label: text.quit, role: 'quit' }
      ]
    },
    {
      label: text.edit,
      submenu: [
        { label: text.undo, role: 'undo' },
        { label: text.redo, role: 'redo' },
        { type: 'separator' },
        { label: text.cut, role: 'cut' },
        { label: text.copy, role: 'copy' },
        { label: text.paste, role: 'paste' },
        { type: 'separator' },
        { label: text.formatCode, accelerator: 'Ctrl+Shift+F', click: () => send('format-code') },
        { label: text.copyToWord, accelerator: 'Ctrl+Shift+C', click: () => send('copy-word') },
        { label: text.clear, accelerator: 'Ctrl+L', click: () => send('clear-code') }
      ]
    },
    {
      label: text.view,
      submenu: [
        { label: text.reload, role: 'reload' },
        { label: text.forceReload, role: 'forceReload' },
        { label: text.toggleDevTools, role: 'toggleDevTools' },
        { type: 'separator' },
        { label: text.resetZoom, role: 'resetZoom' },
        { label: text.zoomIn, role: 'zoomIn' },
        { label: text.zoomOut, role: 'zoomOut' },
        { type: 'separator' },
        { label: text.toggleFullscreen, role: 'togglefullscreen' }
      ]
    },
    {
      label: text.help,
      submenu: [
        {
          label: text.about,
          click: () => {
            void showAboutDialog(language);
          }
        }
      ]
    }
  ];

  if (process.platform === 'darwin') {
    template.unshift({
      label: app.name,
      submenu: [{ role: 'about' }, { type: 'separator' }, { role: 'quit' }]
    });
  }

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}
