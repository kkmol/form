import { useCallback } from 'react'
import type { FormValues, DraftState } from '@/types/form'
import { schemaVersion } from '@/schemas/lisa-transfer'

const STORAGE_KEY = (formId: string) => `hl-forms:draft:${formId}`

export function useFormDraft(formId: string) {
  const save = useCallback((values: FormValues, step: number) => {
    const draft: DraftState = {
      formId,
      values,
      currentStep: step,
      savedAt: new Date().toISOString(),
      schemaVersion,
    }
    try {
      localStorage.setItem(STORAGE_KEY(formId), JSON.stringify(draft))
    } catch {
      // localStorage may be unavailable in some private browsing modes
    }
  }, [formId])

  const load = useCallback((): DraftState | null => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY(formId))
      if (!raw) return null
      const draft = JSON.parse(raw) as DraftState
      // Discard drafts with a different schema version
      if (draft.schemaVersion !== schemaVersion) {
        localStorage.removeItem(STORAGE_KEY(formId))
        return null
      }
      return draft
    } catch {
      return null
    }
  }, [formId])

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY(formId))
    } catch {
      // ignore
    }
  }, [formId])

  return { save, load, clear }
}
