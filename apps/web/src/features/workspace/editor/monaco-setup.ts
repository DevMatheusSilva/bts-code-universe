/**
 * Monaco empacotado localmente (sem CDN): só a API do editor, as contribuições padrão
 * (busca, autocompletar, atalhos...) e a gramática de Python. Carregado sob demanda.
 */
import { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor/editor';
import 'monaco-editor/features/register.all';
import 'monaco-editor/languages/definitions/python/register';
import EditorWorker from 'monaco-editor/editor/editor.worker?worker';

declare global {
  interface Window {
    MonacoEnvironment?: { getWorker: (workerId: string, label: string) => Worker };
  }
}

window.MonacoEnvironment = { getWorker: () => new EditorWorker() };

/** Tema escuro roxo da plataforma (PRD §6.3), com contraste confortável. */
monaco.editor.defineTheme('bts-night', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '8a80a3', fontStyle: 'italic' },
    { token: 'keyword', foreground: 'c4a7ff' },
    { token: 'string', foreground: 'f5b8d6' },
    { token: 'number', foreground: '86d7b0' },
    { token: 'type', foreground: 'f4ce8a' },
    { token: 'identifier', foreground: 'f8f5ff' },
    { token: 'delimiter', foreground: 'b7aec9' },
  ],
  colors: {
    'editor.background': '#141026',
    'editor.foreground': '#f8f5ff',
    'editorLineNumber.foreground': '#5d5380',
    'editorLineNumber.activeForeground': '#d8b4fe',
    'editor.lineHighlightBackground': '#1f193a',
    'editor.selectionBackground': '#8b5cf655',
    'editorCursor.foreground': '#d8b4fe',
    'editorIndentGuide.background1': '#2a2244',
    'editorWidget.background': '#1b1630',
    'editorSuggestWidget.background': '#1b1630',
    'editorSuggestWidget.selectedBackground': '#3a2f5a',
    'scrollbarSlider.background': '#3a2f5a88',
  },
});

loader.config({ monaco });

export { monaco };
