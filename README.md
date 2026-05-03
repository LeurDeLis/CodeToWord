# CodeToWord

**[中文](README_CN.md) | English**

CodeToWord is an offline Windows desktop tool for formatting code and copying it as rich-text code blocks ready to paste into Microsoft Word or WPS Word. Built with Electron, Vite, React, and TypeScript, it provides code editing, syntax highlighting, formatting, preview, copy-to-Word, theming, and display customization out of the box.

## Key Features

- Open, edit, and save local code files.
- Automatic language detection with manual override.
- Code formatting for JavaScript, TypeScript, HTML, CSS, JSON, YAML, Markdown, C/C++, Python, and Shell.
- Syntax highlighting and rich-text copy for XML, SQL, Java, C#, PHP, Ruby, Go, Rust, Plain Text, and more.
- Shiki-powered theme preview — what you see is what gets pasted into Word.
- Configurable font family, font size, line numbers, line wrapping, background, border, and copy mode.
- Copy as rich HTML, plain text, HTML source, or Markdown fenced code block.
- Chinese and English UI.

## Requirements

- OS: Windows 10 / Windows 11
- Node.js: 18 or later
- npm: 9 or later
- Optional external formatters:
  - `clang-format.exe` — C/C++ formatting
  - `ruff.exe` or `black.exe` — Python formatting
  - `shfmt.exe` — Shell formatting

The application runs entirely offline. It never uploads user code, calls remote APIs, or loads from a CDN. User settings are stored in the Electron `userData` directory (Windows AppData).

## Project Structure

```text
CodeToWord/
  package.json
  package-lock.json
  vite.config.ts
  tsconfig.json
  tsconfig.main.json
  electron-builder.yml
  index.html
  src/
    main/              Electron main process, menu, window, file I/O, clipboard, and formatter process
    renderer/          React renderer process, editor, preview, settings, and status bar
    shared/            Languages, themes, settings, samples, and shared types
  resources/
    formatters/        Optional local formatter binaries
    icon/              Application icons
  tests/
    unit/              Unit tests
```

## Installation & Usage

### 1. Clone the Repository

```bash
git clone https://github.com/LeurDeLis/CodeToWord
cd CodeToWord
```

You can also download the source archive and extract it.

### 2. Install Dependencies

```bash
npm install
```

### 3. Run in Development Mode

```bash
npm run dev
```

This starts the Vite dev server and the Electron main process concurrently.

### 4. Using the Application

1. Click the **Open** button on the toolbar or press `Ctrl+O` to open a code file.
2. Paste or edit code in the left editor pane.
3. Choose a language, theme, font, font size, and whether to show line numbers.
4. Click **Format** or press `Ctrl+Shift+F` to format the code.
5. Verify the result in the right preview pane.
6. Click **Copy to Word** or press `Ctrl+Shift+C`, then paste into Microsoft Word / WPS Word.
7. Open the settings panel via the toolbar button or `Ctrl+,`.
8. View version info and the repository link via **Help → About**.

## Development, Testing & Deployment

### Type Checking

```bash
npm run typecheck
```

### Unit Tests

```bash
npm run test
```

### Build

```bash
npm run build
```

This builds both the renderer and the Electron main process. Output directories:

- `dist/` — renderer build artifacts
- `dist-electron/` — main process build artifacts

### Package for Windows (Installer + Portable)

```bash
npm run dist
```

Artifacts are written to `release/` and typically include:

- NSIS installer: `release/*Setup*.exe`
- Portable executable: `release/*portable*.exe` or `release/*0.1.0*.exe`
- Unpacked directory: `release/win-unpacked/`

These build artifacts should not be committed to the repository.

## Local Formatter Configuration

Optional formatter binaries can be placed in:

```text
resources/formatters/win32/
```

Supported file names:

- `clang-format.exe`
- `ruff.exe`
- `black.exe`
- `shfmt.exe`

Both development mode and the packaged application will look for binaries in this directory first. If not found, the app falls back to the system `PATH`. Formatter binaries are runtime dependencies and should not be committed to the repository.

## Keyboard Shortcuts

- `Ctrl+O` — Open file
- `Ctrl+S` — Save current code
- `Ctrl+Shift+F` — Format code
- `Ctrl+Shift+C` — Copy to Word
- `Ctrl+L` — Clear editor
- `Ctrl+,` — Open settings

## Screenshots

#### Light Theme

![image-20260504005208205](media/image-20260504005208205.png)

#### Dark Theme

![image-20260504005244569](media/image-20260504005244569.png)

## What to Commit

The repository should contain only source code and configuration files:

- `src/`
- `tests/`
- `resources/` (documentation and non-binary config only)
- `package.json`
- `package-lock.json`
- `vite.config.ts`
- `tsconfig*.json`
- `electron-builder.yml`
- `index.html`
- `README.md`
- `README_EN.md`
- `.gitignore`

Do not commit dependencies, build artifacts, installers, caches, logs, or local environment files such as `node_modules/`, `dist/`, `dist-electron/`, `release/`, `coverage/`, `.vite/`, `*.log`, `.env*`, etc.
