import type { ZodTypeAny } from 'zod'

export type FieldType =
  | 'text' | 'email' | 'tel'
  | 'currency'
  | 'date-of-birth'
  | 'ni-number'
  | 'sort-code'
  | 'address'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'signature'
  | 'file-upload'
  | 'legal-copy'
  | 'address-lookup'
  | 'provider-lookup'

export interface SelectOption {
  value: string
  label: string
}

export interface FieldConfig {
  id: string
  type: FieldType
  label: string
  hint?: any
  tooltip?: any
  required?: boolean
  placeholder?: string
  options?: SelectOption[]
  content?: string           // for legal-copy blocks
  condition?: (values: FormValues) => boolean
  autoComplete?: string
  prefix?: string            // e.g. "£" for currency
  gridSpan?: number          // for CSS grid layout (1-12)
}

export interface StepConfig {
  id: string
  greeting?: string | ((values: FormValues, authContext?: { isLoggedIn: boolean }) => string)
  title: string | ((values: FormValues, authContext?: { isLoggedIn: boolean }) => string)
  description?: string | ((values: FormValues, authContext?: { isLoggedIn: boolean }) => string)
  fields: FieldConfig[]
  condition?: (values: FormValues, authContext?: { isLoggedIn: boolean }) => boolean
}

export interface FormConfig {
  id: string
  title: string
  subtitle?: string
  steps: StepConfig[]
  demoScenarios?: DemoScenario[]
}

export interface DemoScenario {
  id: string
  label: string
  description: string
  values: FormValues
}

export type FormValues = Record<string, unknown>

export interface DraftState {
  formId: string
  values: FormValues
  currentStep: number
  savedAt: string
  schemaVersion: string
}
