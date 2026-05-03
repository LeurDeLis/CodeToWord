import { app } from 'electron';
import path from 'node:path';

export function getResourcePath(...segments: string[]) {
  const resourceRoot = app.isPackaged ? path.join(process.resourcesPath, 'resources') : path.join(app.getAppPath(), 'resources');
  return path.join(resourceRoot, ...segments);
}

export function getAppIconPath() {
  return getResourcePath('icon', 'app_icon.png');
}
