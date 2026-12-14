import type { DraftView, Language } from '@bts/shared';
import { api } from './api-client';

export function fetchDraft(challengeId: string, language: Language) {
  return api.get<{ draft: DraftView | null }>(`/drafts/${challengeId}?language=${language}`).then((r) => r.draft);
}

export function saveDraft(challengeId: string, language: Language, sourceCode: string) {
  return api.put<DraftView>(`/drafts/${challengeId}`, { language, sourceCode });
}

/** Cópia local do rascunho: protege o código se a rede cair (PRD §16). */
export interface LocalDraft {
  sourceCode: string;
  updatedAt: string;
}

const key = (challengeId: string, language: Language) => `bts:draft:${challengeId}:${language}`;

export const localDrafts = {
  get(challengeId: string, language: Language): LocalDraft | null {
    try {
      const raw = localStorage.getItem(key(challengeId, language));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<LocalDraft>;
      return typeof parsed.sourceCode === 'string' && typeof parsed.updatedAt === 'string' ? (parsed as LocalDraft) : null;
    } catch {
      return null;
    }
  },
  set(challengeId: string, language: Language, draft: LocalDraft) {
    try {
      localStorage.setItem(key(challengeId, language), JSON.stringify(draft));
    } catch {
      // Armazenamento cheio ou bloqueado: o backend continua sendo a cópia principal.
    }
  },
};
