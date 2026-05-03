# CodeToWord

**中文 | [English](README_EN.md)**

CodeToWord 是一款离线运行的 Windows 桌面工具，用于将代码格式化并复制为适合粘贴到 Microsoft Word / WPS Word 的富文本代码块。软件基于 Electron、Vite、React 和 TypeScript 开发，内置代码编辑、语法高亮、格式化、预览、复制到 Word、主题和显示参数配置等功能。

## 主要功能

- 支持打开、编辑、保存本地代码文件。
- 支持自动识别语言，也可以手动选择语言。
- 支持 JavaScript、TypeScript、HTML、CSS、JSON、YAML、Markdown、C/C++、Python、Shell 等语言的格式化。
- 支持 XML、SQL、Java、C#、PHP、Ruby、Go、Rust、Plain Text 等语言的高亮和富文本复制。
- 支持 Shiki 主题预览，预览效果用于复制到 Word。
- 支持字体、字号、行号、换行、背景、边框、复制模式等设置。
- 支持复制富文本 HTML、纯文本、HTML 源码和 Markdown 代码块。
- 支持中文和英文界面。

## 环境要求

- 操作系统：Windows 10 / Windows 11
- Node.js：18 或更高版本
- npm：9 或更高版本
- 可选外部格式化器：
  - `clang-format.exe`：用于 C/C++ 格式化
  - `ruff.exe` 或 `black.exe`：用于 Python 格式化
  - `shfmt.exe`：用于 Shell 格式化

应用默认离线运行，不上传用户代码，不依赖远程接口，不使用 CDN。用户配置保存在 Electron `userData` 目录中，也就是 Windows AppData 下的应用数据目录。

## 项目结构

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
    main/              Electron 主进程、菜单、窗口、文件、剪贴板和格式化进程
    renderer/          React 渲染进程、编辑器、预览、设置和状态栏
    shared/            语言、主题、设置、示例和共享类型
  resources/
    formatters/        可选本地格式化器目录
    icon/              图标目录
  tests/
    unit/              单元测试
```

## 安装和使用

### 1. 获取源码

```bash
git clone https://github.com/LeurDeLis/CodeToWord
cd CodeToWord
```

如果是直接下载源码压缩包，解压后进入项目根目录即可。

### 2. 安装依赖

```bash
npm install
```

### 3. 开发模式运行

```bash
npm run dev
```

开发模式会同时启动 Vite 渲染进程和 Electron 主进程。

### 4. 使用软件

1. 点击工具栏的打开按钮，或使用 `Ctrl+O` 打开代码文件。
2. 在左侧编辑区粘贴或编辑代码。
3. 根据需要选择语言、主题、字体、字号和是否显示行号。
4. 点击“格式化”或使用 `Ctrl+Shift+F` 格式化代码。
5. 在右侧预览区确认效果。
6. 点击“复制到 Word”或使用 `Ctrl+Shift+C`，再粘贴到 Microsoft Word / WPS Word。
7. 通过工具栏设置按钮或 `Ctrl+,` 打开设置面板。
8. 通过菜单“帮助 -> 关于本软件”查看版本信息和开源链接。

## 开发、测试和部署

### 类型检查

```bash
npm run typecheck
```

### 单元测试

```bash
npm run test
```

### 构建

```bash
npm run build
```

该命令会构建渲染进程和 Electron 主进程，输出目录为：

- `dist/`：渲染进程构建产物
- `dist-electron/`：主进程构建产物

### 打包 Windows 安装包和便携版

```bash
npm run dist
```

打包产物输出到 `release/`，通常包含：

- NSIS 安装包：`release/*Setup*.exe`
- 便携版程序：`release/*portable*.exe` 或 `release/*0.1.0*.exe`
- 解包目录：`release/win-unpacked/`

这些构建产物不需要提交到源码仓库。

## 本地格式化器配置

可选二进制格式化器可以放在：

```text
resources/formatters/win32/
```

支持的文件名：

- `clang-format.exe`
- `ruff.exe`
- `black.exe`
- `shfmt.exe`

开发模式和打包后都会优先读取该目录下的本地二进制文件。如果不存在，会尝试从系统 `PATH` 查找同名命令。二进制格式化器属于运行依赖或发布资源，默认不提交到源码仓库。

## 常用快捷键

- `Ctrl+O`：打开文件
- `Ctrl+S`：保存当前代码
- `Ctrl+Shift+F`：格式化代码
- `Ctrl+Shift+C`：复制到 Word
- `Ctrl+L`：清空编辑区
- `Ctrl+,`：打开设置

## 应用界面

#### 浅色

![image-20260504005208205](media/image-20260504005208205.png)

#### 深色

![image-20260504005244569](media/image-20260504005244569.png)

## 提交到仓库的内容

仓库建议只保留源码和配置文件，包括：

- `src/`
- `tests/`
- `resources/` 中的说明文件和非二进制配置
- `package.json`
- `package-lock.json`
- `vite.config.ts`
- `tsconfig*.json`
- `electron-builder.yml`
- `index.html`
- `README.md`
- `.gitignore`

不要提交依赖目录、构建产物、安装包、缓存、日志和本地环境文件，例如 `node_modules/`、`dist/`、`dist-electron/`、`release/`、`coverage/`、`.vite/`、`*.log`、`.env*` 等。

