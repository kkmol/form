import type { FormValues, DraftState } from '@/types/form'

const MOCK_DELAY = 1000
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Creates a new draft session.
 * Real implementation would POST /drafts
 */
export async function createDraft(formId: string, email: string) {
  await delay(MOCK_DELAY)
  const draftId = 'd_' + Math.random().toString(36).substring(2, 9)
  return {
    draftId,
    resumeToken: 'mock-token',
    resumeUrl: `https://forms.hl.co.uk/#/form/${formId}?draft=${draftId}&token=mock`,
  }
}

/**
 * Loads a saved draft.
 * Real implementation would GET /drafts/:draftId
 */
export async function loadDraft(draftId: string, token: string): Promise<DraftState | null> {
  await delay(MOCK_DELAY)
  // Returning null here to let the app fall back to localStorage for the POC
  return null
}

/**
 * Auto-saves draft state.
 * Real implementation would PATCH /drafts/:draftId
 */
export async function updateDraft(draftId: string, token: string, payload: DraftState) {
  await delay(MOCK_DELAY)
  return { success: true }
}

/**
 * Cleans up a draft after submission.
 * Real implementation would DELETE /drafts/:draftId
 */
export async function deleteDraft(draftId: string, token: string) {
  await delay(MOCK_DELAY)
  return { success: true }
}

/**
 * Final form submission.
 * Real implementation would POST /submit/:formId
 */
export async function submitForm(formId: string, payload: FormValues) {
  await delay(MOCK_DELAY * 1.5)
  return {
    referenceId: 'REF-' + new Date().getFullYear() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase(),
    confirmedAt: new Date().toISOString(),
  }
}

/**
 * Gets a presigned S3 URL for file uploads.
 * Real implementation would POST /uploads/presign
 */
export async function getPresignedUploadUrl(draftId: string, filename: string, contentType: string) {
  await delay(MOCK_DELAY)
  return {
    uploadUrl: `https://mock-s3-bucket.s3.eu-west-2.amazonaws.com/${filename}`,
    fileKey: `drafts/${draftId}/${filename}`
  }
}
