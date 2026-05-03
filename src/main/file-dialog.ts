import { BrowserWindow, dialog } from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';

export type OpenFileResult = {
  canceled: boolean;
  filePath?: string;
  fileName?: string;
  content?: string;
};

export type SaveFileInput = {
  content: string;
  defaultPath?: string;
  filters?: Electron.FileFilter[];
};

export type SaveFileResult = {
  canceled: boolean;
  filePath?: string;
};

export async function openCodeFile(window: BrowserWindow): Promise<OpenFileResult> {
  const result = await dialog.showOpenDialog(window, {
    title: 'Open code file',
    properties: ['openFile'],
    filters: [
      { name: 'Code files', extensions: ['c', 'h', 'cpp', 'hpp', 'py', 'html', 'htm', 'css', 'js', 'jsx', 'ts', 'tsx', 'sh', 'bash', 'json', 'xml', 'yaml', 'yml', 'md', 'sql', 'java', 'cs', 'php', 'rb', 'go', 'rs', 'txt'] },
      { name: 'All files', extensions: ['*'] }
    ]
  });

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true };
  }

  const filePath = result.filePaths[0];
  const content = await fs.readFile(filePath, 'utf8');
  return {
    canceled: false,
    filePath,
    fileName: path.basename(filePath),
    content
  };
}

export async function saveCodeFile(window: BrowserWindow, input: SaveFileInput): Promise<SaveFileResult> {
  const result = await dialog.showSaveDialog(window, {
    title: 'Save file',
    defaultPath: input.defaultPath,
    filters: input.filters ?? [
      { name: 'Text files', extensions: ['txt'] },
      { name: 'All files', extensions: ['*'] }
    ]
  });

  if (result.canceled || !result.filePath) {
    return { canceled: true };
  }

  await fs.writeFile(result.filePath, input.content, 'utf8');
  return { canceled: false, filePath: result.filePath };
}
