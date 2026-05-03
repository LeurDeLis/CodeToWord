import CodeMirror from '@uiw/react-codemirror';
import { EditorView, keymap, type ViewUpdate } from '@codemirror/view';
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import { StreamLanguage } from '@codemirror/language';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import { cpp } from '@codemirror/lang-cpp';
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { markdown } from '@codemirror/lang-markdown';
import { php } from '@codemirror/lang-php';
import { python } from '@codemirror/lang-python';
import { rust } from '@codemirror/lang-rust';
import { sql } from '@codemirror/lang-sql';
import { xml } from '@codemirror/lang-xml';
import { oneDark } from '@codemirror/theme-one-dark';
import type { Extension } from '@codemirror/state';
import type { DragEvent } from 'react';
import type { SupportedLanguage } from '@shared/languages';

type Props = {
  code: string;
  language: SupportedLanguage;
  uiTheme: 'light' | 'dark' | 'system';
  wrapLines: boolean;
  onChange: (code: string) => void;
  onCursorChange: (line: number, column: number) => void;
  onFileDrop: (fileName: string, content: string) => void;
  onPasteCode?: () => void;
};

function languageExtension(language: SupportedLanguage): Extension[] {
  switch (language) {
    case 'c':
    case 'cpp':
    case 'csharp':
      return [cpp()];
    case 'python':
      return [python()];
    case 'html':
      return [html()];
    case 'css':
      return [css()];
    case 'javascript':
      return [javascript({ jsx: true })];
    case 'typescript':
      return [javascript({ jsx: true, typescript: true })];
    case 'bash':
      return [StreamLanguage.define(shell)];
    case 'json':
      return [json()];
    case 'xml':
      return [xml()];
    case 'yaml':
      return [];
    case 'markdown':
      return [markdown()];
    case 'sql':
      return [sql()];
    case 'java':
      return [java()];
    case 'php':
      return [php()];
    case 'rust':
      return [rust()];
    default:
      return [];
  }
}

function editorTheme(isDark: boolean) {
  return EditorView.theme(
    {
      '&': {
        height: '100%',
        fontSize: '13px'
      },
      '.cm-scroller': {
        fontFamily: '"Cascadia Code", Consolas, "Courier New", monospace'
      },
      '.cm-content': {
        padding: '12px 0'
      },
      '.cm-line': {
        padding: '0 12px'
      },
      '.cm-gutters': {
        borderRight: `1px solid ${isDark ? '#303642' : '#d9dee8'}`
      },
      '.cm-activeLineGutter, .cm-activeLine': {
        backgroundColor: isDark ? 'rgba(79, 98, 148, 0.22)' : 'rgba(59, 130, 246, 0.08)'
      }
    },
    { dark: isDark }
  );
}

export function CodeEditor(props: Props) {
  const isDark = props.uiTheme === 'dark' || (props.uiTheme === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  const extensions = [
    ...languageExtension(props.language),
    highlightSelectionMatches(),
    keymap.of(searchKeymap),
    editorTheme(isDark),
    EditorView.domEventHandlers({
      paste: () => {
        props.onPasteCode?.();
        return false;
      }
    }),
    props.wrapLines ? EditorView.lineWrapping : []
  ];

  const handleUpdate = (update: ViewUpdate) => {
    if (update.selectionSet || update.docChanged) {
      const head = update.state.selection.main.head;
      const line = update.state.doc.lineAt(head);
      props.onCursorChange(line.number, head - line.from + 1);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    const file = event.dataTransfer.files?.[0];
    if (!file) {
      return;
    }
    event.preventDefault();
    const reader = new FileReader();
    reader.onload = () => props.onFileDrop(file.name, String(reader.result ?? ''));
    reader.readAsText(file);
  };

  return (
    <div className="editor-shell" onDrop={handleDrop} onDragOver={(event) => event.preventDefault()}>
      <CodeMirror
        value={props.code}
        height="100%"
        theme={isDark ? oneDark : 'light'}
        extensions={extensions}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          autocompletion: true,
          highlightActiveLine: true,
          highlightSelectionMatches: true
        }}
        onChange={props.onChange}
        onUpdate={handleUpdate}
      />
    </div>
  );
}
