import { CheckCircle2, ExternalLink, Eye, EyeOff, KeyRound, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Spinner } from '@/components/ui/Spinner';
import { resetTime } from '@/features/music/format';
import { useClearYoutubeKey, useSaveYoutubeKey, useYoutubeSettings } from '@/services/music';

/**
 * Configuração da chave da YouTube Data API pela interface. A chave vai só para o servidor (que a
 * valida com o Google antes de salvar); a interface nunca a recebe de volta — só os 4 últimos caracteres.
 */
export function YoutubeKeySettings() {
  const settings = useYoutubeSettings();
  const save = useSaveYoutubeKey();
  const clear = useClearYoutubeKey();
  const [key, setKey] = useState('');
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(false);

  if (settings.isPending) return <Spinner label="Carregando configuração" />;
  if (settings.isError) return <ErrorState error={settings.error} title="Não foi possível carregar a configuração" onRetry={() => void settings.refetch()} />;

  const view = settings.data;
  const showForm = !view.configured || editing;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    save.mutate(key, {
      onSuccess: () => {
        setKey('');
        setEditing(false);
        setShow(false);
      },
    });
  };

  return (
    <div className="space-y-5">
      {view.configured ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-success/30 bg-success/10 p-4">
          <CheckCircle2 aria-hidden className="size-5 shrink-0 text-success" />
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold">Busca do YouTube ativada</p>
            <p className="text-muted">
              Chave <span className="font-mono">{view.keyHint}</span>{' '}
              {view.source === 'app' ? 'configurada aqui na aplicação' : 'definida no .env do servidor'}.
            </p>
          </div>
          {!editing && (
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>Trocar chave</Button>
              {view.source === 'app' && (
                <Button variant="ghost" size="sm" onClick={() => clear.mutate()} disabled={clear.isPending}>
                  <Trash2 aria-hidden className="size-4" /> Remover
                </Button>
              )}
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted">
          Sem chave, a Sala de Música abre a busca no YouTube numa nova aba (links colados continuam tocando aqui).
          Com uma chave gratuita da YouTube Data API v3, a busca acontece dentro da plataforma.
        </p>
      )}

      {showForm && (
        <form onSubmit={onSubmit} className="space-y-3">
          <label htmlFor="youtube-key" className="block text-sm font-semibold">Chave da YouTube Data API v3</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <KeyRound aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
              <input
                id="youtube-key"
                type={show ? 'text' : 'password'}
                value={key}
                onChange={(e) => setKey(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder="AIza…"
                className="h-11 w-full rounded-full border border-line bg-bg/60 pl-10 pr-11 font-mono text-sm placeholder:text-faint focus:border-secondary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? 'Ocultar chave' : 'Mostrar chave'}
                className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-faint hover:text-text"
              >
                {show ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
              </button>
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="h-11" disabled={!key.trim() || save.isPending}>
                {save.isPending ? 'Verificando…' : 'Verificar e salvar'}
              </Button>
              {editing && (
                <Button variant="ghost" className="h-11" onClick={() => { setEditing(false); setKey(''); save.reset(); }}>
                  Cancelar
                </Button>
              )}
            </div>
          </div>
          {save.error && <p role="alert" className="text-sm text-error">{save.error.message}</p>}
          <p className="text-xs text-faint">
            A chave é conferida com o Google e guardada só no servidor; ela nunca volta para o navegador.
          </p>
        </form>
      )}

      <div className="rounded-2xl border border-line-soft bg-elevated/40 p-4">
        <div className="flex justify-between text-sm">
          <span className="font-semibold">Pesquisas hoje</span>
          <span className="font-mono text-muted">{view.usage.used}/{view.usage.limit}</span>
        </div>
        <ProgressBar className="mt-2" value={view.usage.used} max={Math.max(1, view.usage.limit)} label="Pesquisas usadas hoje" />
        <p className="mt-2 text-xs text-faint">
          Para não gastar a cota gratuita do YouTube, a busca para em {view.usage.limit} pesquisas por dia e volta às{' '}
          {resetTime(view.usage.resetsAt)} (meia-noite no horário do Pacífico, quando o Google zera a cota). Pesquisas
          repetidas vêm do cache e não contam.
        </p>
      </div>

      <details className="text-sm">
        <summary className="cursor-pointer font-semibold text-accent">Como conseguir uma chave (gratuita)</summary>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-muted">
          <li>
            Acesse o{' '}
            <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
              Google Cloud Console <ExternalLink aria-hidden className="inline size-3" />
            </a>{' '}
            e crie um projeto.
          </li>
          <li>Em “APIs e serviços → Biblioteca”, ative a <strong>YouTube Data API v3</strong>.</li>
          <li>Em “Credenciais”, crie uma <strong>chave de API</strong>.</li>
          <li>Restrinja a chave à YouTube Data API v3 e cole aqui.</li>
        </ol>
      </details>
    </div>
  );
}
