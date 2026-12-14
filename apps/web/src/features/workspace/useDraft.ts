import type { Language } from '@bts/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchDraft, localDrafts, saveDraft } from '@/services/drafts';

export type DraftSaveState = 'loading' | 'idle' | 'pending' | 'saving' | 'saved' | 'local-only';

const SAVE_DELAY_MS = 1200;

/**
 * Rascunho do editor com duas cópias (PRD §16): localStorage (imediata, sobrevive à queda da rede)
 * e backend (CodeDraft, debounce). Ao abrir, usa a mais recente; se a local for mais nova, reenvia.
 */
export function useDraft(challengeId: string, language: Language, starterCode: string) {
  const [code, setCode] = useState<string | null>(null);
  const [state, setState] = useState<DraftSaveState>('loading');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const edited = useRef(false);
  const lastSaved = useRef<string | null>(null);
  const latest = useRef<string | null>(null);

  const persist = useCallback(
    async (source: string) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      if (source === lastSaved.current) {
        setState('saved');
        return;
      }
      setState('saving');
      try {
        const saved = await saveDraft(challengeId, language, source);
        lastSaved.current = source;
        // Só marca como salvo se nada mudou enquanto a requisição estava no ar.
        if (latest.current === source) {
          localDrafts.set(challengeId, language, { sourceCode: source, updatedAt: saved.updatedAt });
          setState('saved');
        }
      } catch {
        setState('local-only');
      }
    },
    [challengeId, language],
  );

  // Carrega: local primeiro (instantâneo), depois reconcilia com o backend.
  useEffect(() => {
    let cancelled = false;
    edited.current = false;
    lastSaved.current = null;
    const local = localDrafts.get(challengeId, language);
    latest.current = local?.sourceCode ?? null;
    setCode(local?.sourceCode ?? null);
    setState('loading');

    fetchDraft(challengeId, language)
      .then((server) => {
        if (cancelled) return;
        if (server) lastSaved.current = server.sourceCode;
        if (edited.current) return; // a aprendiz já começou a digitar: não sobrescreve
        if (server && (!local || server.updatedAt >= local.updatedAt)) {
          latest.current = server.sourceCode;
          setCode(server.sourceCode);
          localDrafts.set(challengeId, language, { sourceCode: server.sourceCode, updatedAt: server.updatedAt });
          setState('saved');
        } else if (local) {
          // Edições locais mais novas (ex.: feitas offline): envia ao backend.
          void persist(local.sourceCode);
        } else {
          latest.current = starterCode;
          setCode(starterCode);
          setState('idle');
        }
      })
      .catch(() => {
        if (cancelled || edited.current) return;
        latest.current = local?.sourceCode ?? starterCode;
        setCode(local?.sourceCode ?? starterCode);
        setState(local ? 'local-only' : 'idle');
      });

    return () => {
      cancelled = true;
      // Saindo do desafio com alteração pendente: salva já (fire-and-forget).
      if (timer.current && latest.current !== null) {
        clearTimeout(timer.current);
        timer.current = null;
        void saveDraft(challengeId, language, latest.current).catch(() => undefined);
      }
    };
  }, [challengeId, language, starterCode, persist]);

  const update = useCallback(
    (source: string) => {
      edited.current = true;
      latest.current = source;
      setCode(source);
      localDrafts.set(challengeId, language, { sourceCode: source, updatedAt: new Date().toISOString() });
      setState('pending');
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void persist(source), SAVE_DELAY_MS);
    },
    [challengeId, language, persist],
  );

  const saveNow = useCallback(() => {
    if (latest.current !== null) void persist(latest.current);
  }, [persist]);

  const reset = useCallback(() => {
    edited.current = true;
    latest.current = starterCode;
    setCode(starterCode);
    localDrafts.set(challengeId, language, { sourceCode: starterCode, updatedAt: new Date().toISOString() });
    void persist(starterCode);
  }, [challengeId, language, starterCode, persist]);

  return { code, state, update, saveNow, reset };
}
