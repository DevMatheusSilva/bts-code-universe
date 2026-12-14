import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from './cn';

/** Markdown do conteúdo (enunciados, histórias, explicações). HTML bruto é ignorado por padrão. */
const components: Components = {
  p: (props) => <p className="my-3 leading-relaxed" {...props} />,
  ul: (props) => <ul className="my-3 list-disc space-y-1 pl-5" {...props} />,
  ol: (props) => <ol className="my-3 list-decimal space-y-1 pl-5" {...props} />,
  strong: (props) => <strong className="font-semibold text-text" {...props} />,
  a: (props) => <a className="text-accent underline underline-offset-2" target="_blank" rel="noreferrer" {...props} />,
  blockquote: (props) => (
    <blockquote className="my-4 rounded-xl border border-primary/30 bg-primary/10 px-4 py-1 text-sm text-text/90" {...props} />
  ),
  code: ({ className, children, ...props }) => {
    const block = /language-/.test(className ?? '') || String(children).includes('\n');
    return block ? (
      <code className={cn('block', className)} {...props}>{children}</code>
    ) : (
      <code className="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-[0.85em] text-accent" {...props}>{children}</code>
    );
  },
  pre: (props) => <pre className="my-3 overflow-x-auto rounded-xl border border-line-soft bg-bg/70 p-3 font-mono text-sm" {...props} />,
  table: (props) => <div className="my-3 overflow-x-auto"><table className="w-full border-collapse text-sm" {...props} /></div>,
  th: (props) => <th className="border border-line-soft bg-elevated px-2 py-1 text-left" {...props} />,
  td: (props) => <td className="border border-line-soft px-2 py-1" {...props} />,
};

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn('text-[0.95rem] text-text/90', className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
