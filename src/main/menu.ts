import { BrowserWindow, Menu, app, dialog, shell } from 'electron';
import type { DisplayLanguage } from '../shared/settings';

const APP_RELEASE_DATE = '2026-04-26';
const APP_AUTHOR = 'MFK';
const OPEN_SOURCE_URL = 'https://github.com/MFK/CodeToWord';

function send(action: string) {
  const window = BrowserWindow.getFocusedWindow();
  window?.webContents.send('menu-action', action);
}

async function showAboutDialog(language: DisplayLanguage) {
  const window = BrowserWindow.getFocusedWindow();
  const isEnglish = language === 'en-US';
  const detail = isEnglish
    ? [
        `Version: ${app.getVersion()}`,
        `Release date: ${APP_RELEASE_DATE}`,
        `Author: ${APP_AUTHOR}`,
        `Open source: ${OPEN_SOURCE_URL}`
      ].join('\n')
    : [`版本号：${app.getVersion()}`, `发布日期：${APP_RELEASE_DATE}`, `作者：${APP_AUTHOR}`, `开源链接：${OPEN_SOURCE_URL}`].join('\n');
  const options: Electron.MessageBoxOptions = {
    type: 'info',
    title: isEnglish ? 'About CodeToWord' : '关于本软件',
    message: 'CodeToWord',
    detail,
    buttons: [isEnglish ? 'OK' : '确定', isEnglish ? 'Open Source Link' : '打开开源链接'],
    defaultId: 0,
    cancelId: 0,
    noLink: true
  };

  const result = window ? await dialog.showMessageBox(window, options) : await dialog.showMessageBox(options);
  if (result.response === 1) {
    await shell.openExternal(OPEN_SOURCE_URL);
  }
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
