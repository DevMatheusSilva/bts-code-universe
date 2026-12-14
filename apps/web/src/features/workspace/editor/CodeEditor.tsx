import Editor, { type OnMount } from '@monaco-editor/react';
import { useEffect, useRef } from 'react';
import { Spinner } from '@/components/ui/Spinner';
import { monaco } from './monaco-setup';

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: 'python';
  onRun?: () => void;
  onSubmit?: () => void;
  onSave?: () => void;
  /** Linha com erro (sintaxe), destacada no editor. */
  errorLine?: number | null;
  errorMessage?: string;
}

/** Editor Monaco. Este módulo é carregado sob demanda (React.lazy) para não pesar nas outras páginas. */
export default function CodeEditor({ value, onChange, language, onRun, onSubmit, onSave, errorLine, errorMessage }: CodeEditorProps) {
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const handlers = useRef({ onRun, onSubmit, onSave });
  handlers.current = { onRun, onSubmit, onSave };

  const handleMount: OnMount = (editor) => {
    editorRef.current = editor;
    const { KeyMod, KeyCode } = monaco;
    editor.addCommand(KeyMod.CtrlCmd | KeyCode.Enter, () => handlers.current.onRun?.());
    editor.addCommand(KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.Enter, () => handlers.current.onSubmit?.());
    editor.addCommand(KeyMod.CtrlCmd | KeyCode.KeyS, () => handlers.current.onSave?.());
  };

  // Marcador de erro de sintaxe vindo do resultado da execução.
  useEffect(() => {
    const model = editorRef.current?.getModel();
    if (!model) return;
    if (errorLine && errorLine <= model.getLineCount()) {
      monaco.editor.setModelMarkers(model, 'bts', [
        {
          severity: monaco.MarkerSeverity.Error,
          message: errorMessage ?? 'Erro nesta linha',
          startLineNumber: errorLine,
          endLineNumber: errorLine,
          startColumn: 1,
          endColumn: model.getLineMaxColumn(errorLine),
        },
      ]);
    } else {
      monaco.editor.setModelMarkers(model, 'bts', []);
    }
  }, [errorLine, errorMessage, value]);

  return (
    <Editor
      value={value}
      language={language}
      theme="bts-night"
      onChange={(v) => onChange(v ?? '')}
      onMount={handleMount}
      loading={<Spinner label="Carregando editor…" />}
      options={{
        fontFamily: "'JetBrains Mono Variable', ui-monospace, monospace",
        fontSize: 14,
        fontLigatures: true,
        lineNumbers: 'on',
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 4,
        insertSpaces: true,
        detectIndentation: false,
        padding: { top: 12, bottom: 12 },
        renderLineHighlight: 'all',
        smoothScrolling: true,
        wordWrap: 'off',
        ariaLabel: 'Editor de código Python. Ctrl+Enter executa os exemplos; Ctrl+Shift+Enter envia.',
      }}
    />
  );
}
