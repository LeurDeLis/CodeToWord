export type PreviewThemeId =
  | 'light-default'
  | 'github-light'
  | 'github-dark'
  | 'vs-light'
  | 'vs-dark'
  | 'one-dark-pro'
  | 'dracula'
  | 'nord'
  | 'monokai'
  | 'solarized-light'
  | 'solarized-dark'
  | 'midnight'
  | 'eclipse-like'
  | 'emacs-like';

export type PreviewTheme = {
  id: PreviewThemeId;
  label: string;
  shikiTheme: string;
  foreground: string;
  background: string;
  lineNumberColor: string;
  lineNumberBackground: string;
  isDark: boolean;
};

export const PREVIEW_THEMES: PreviewTheme[] = [
  {
    id: 'light-default',
    label: 'Light Default',
    shikiTheme: 'min-light',
    foreground: '#24292f',
    background: '#ffffff',
    lineNumberColor: '#8c959f',
    lineNumberBackground: '#f6f8fa',
    isDark: false
  },
  {
    id: 'github-light',
    label: 'GitHub Light',
    shikiTheme: 'github-light',
    foreground: '#24292f',
    background: '#ffffff',
    lineNumberColor: '#8c959f',
    lineNumberBackground: '#f6f8fa',
    isDark: false
  },
  {
    id: 'github-dark',
    label: 'GitHub Dark',
    shikiTheme: 'github-dark',
    foreground: '#c9d1d9',
    background: '#0d1117',
    lineNumberColor: '#6e7681',
    lineNumberBackground: '#161b22',
    isDark: true
  },
  {
    id: 'vs-light',
    label: 'Visual Studio Light',
    shikiTheme: 'light-plus',
    foreground: '#000000',
    background: '#ffffff',
    lineNumberColor: '#858585',
    lineNumberBackground: '#f3f3f3',
    isDark: false
  },
  {
    id: 'vs-dark',
    label: 'Visual Studio Dark',
    shikiTheme: 'dark-plus',
    foreground: '#d4d4d4',
    background: '#1e1e1e',
    lineNumberColor: '#858585',
    lineNumberBackground: '#252526',
    isDark: true
  },
  {
    id: 'one-dark-pro',
    label: 'One Dark Pro',
    shikiTheme: 'one-dark-pro',
    foreground: '#abb2bf',
    background: '#282c34',
    lineNumberColor: '#636d83',
    lineNumberBackground: '#21252b',
    isDark: true
  },
  {
    id: 'dracula',
    label: 'Dracula',
    shikiTheme: 'dracula',
    foreground: '#f8f8f2',
    background: '#282a36',
    lineNumberColor: '#6272a4',
    lineNumberBackground: '#21222c',
    isDark: true
  },
  {
    id: 'nord',
    label: 'Nord',
    shikiTheme: 'nord',
    foreground: '#d8dee9',
    background: '#2e3440',
    lineNumberColor: '#7b869a',
    lineNumberBackground: '#242933',
    isDark: true
  },
  {
    id: 'monokai',
    label: 'Monokai',
    shikiTheme: 'monokai',
    foreground: '#f8f8f2',
    background: '#272822',
    lineNumberColor: '#90908a',
    lineNumberBackground: '#1f201b',
    isDark: true
  },
  {
    id: 'solarized-light',
    label: 'Solarized Light',
    shikiTheme: 'solarized-light',
    foreground: '#657b83',
    background: '#fdf6e3',
    lineNumberColor: '#93a1a1',
    lineNumberBackground: '#eee8d5',
    isDark: false
  },
  {
    id: 'solarized-dark',
    label: 'Solarized Dark',
    shikiTheme: 'solarized-dark',
    foreground: '#839496',
    background: '#002b36',
    lineNumberColor: '#586e75',
    lineNumberBackground: '#073642',
    isDark: true
  },
  {
    id: 'midnight',
    label: 'Midnight',
    shikiTheme: 'poimandres',
    foreground: '#e4f0fb',
    background: '#1b1e28',
    lineNumberColor: '#7a8296',
    lineNumberBackground: '#151821',
    isDark: true
  },
  {
    id: 'eclipse-like',
    label: 'Eclipse-like',
    shikiTheme: 'light-plus',
    foreground: '#111111',
    background: '#ffffff',
    lineNumberColor: '#7f8c8d',
    lineNumberBackground: '#f4f4f4',
    isDark: false
  },
  {
    id: 'emacs-like',
    label: 'Emacs-like',
    shikiTheme: 'solarized-light',
    foreground: '#263238',
    background: '#fbf8ef',
    lineNumberColor: '#8a8f92',
    lineNumberBackground: '#eee9da',
    isDark: false
  }
];

export const PREVIEW_THEME_BY_ID = Object.fromEntries(
  PREVIEW_THEMES.map((theme) => [theme.id, theme])
) as Record<PreviewThemeId, PreviewTheme>;

const DARK_UI_THEME_MAP: Partial<Record<PreviewThemeId, PreviewThemeId>> = {
  'light-default': 'github-dark',
  'github-light': 'github-dark',
  'vs-light': 'vs-dark',
  'solarized-light': 'solarized-dark',
  'eclipse-like': 'vs-dark',
  'emacs-like': 'solarized-dark'
};

const LIGHT_UI_THEME_MAP: Partial<Record<PreviewThemeId, PreviewThemeId>> = {
  'github-dark': 'github-light',
  'vs-dark': 'vs-light',
  'one-dark-pro': 'light-default',
  'dracula': 'light-default',
  'nord': 'light-default',
  'monokai': 'light-default',
  'solarized-dark': 'solarized-light',
  'midnight': 'light-default'
};

export function getUiMatchedPreviewThemeId(previewTheme: PreviewThemeId, uiTheme: 'light' | 'dark'): PreviewThemeId {
  const theme = PREVIEW_THEME_BY_ID[previewTheme] ?? PREVIEW_THEME_BY_ID['github-light'];
  if (uiTheme === 'dark' && !theme.isDark) {
    return DARK_UI_THEME_MAP[previewTheme] ?? 'github-dark';
  }
  if (uiTheme === 'light' && theme.isDark) {
    return LIGHT_UI_THEME_MAP[previewTheme] ?? 'github-light';
  }
  return previewTheme;
}
