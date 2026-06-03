import { useMemo } from 'react'
import type { StepConfig, FieldConfig, FormValues } from '@/types/form'

export function useVisibleSteps(steps: StepConfig[], values: FormValues, authContext?: { isLoggedIn: boolean }): StepConfig[] {
  return useMemo(
    () => steps.filter((s) => !s.condition || s.condition(values, authContext)),
    [steps, values, authContext]
  )
}

export function useVisibleFields(fields: FieldConfig[], values: FormValues): FieldConfig[] {
  return useMemo(
    () => fields.filter((f) => !f.condition || f.condition(values)),
    [fields, values]
  )
}
