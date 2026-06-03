import { useState, useRef, useCallback, useEffect, useId } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useForm, FormProvider, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronLeft, ChevronRight, Check, Pencil, Zap, RotateCcw } from 'lucide-react'
import { z } from 'zod'

import { AppHeader } from '@/components/layout/AppHeader'
import { ProgressRail } from '@/components/ui/ProgressRail'
import { Button } from '@/components/ui/Button'
import { Callout } from '@/components/ui/Callout'
import {
  TextField, CurrencyField, DateOfBirthField, NINumberField,
  SortCodeField, SelectField, RadioGroupField, CheckboxField,
  SignatureField, FileUploadField, LegalCopyBlock, AddressLookupField,
  ProviderLookupField
} from '@/components/fields'

import { lisaTransferConfig } from '@/forms/lisa-transfer/config'
import { demoScenarios } from '@/forms/lisa-transfer/demo-data'
import {
  step1Schema, step2Schema, step3Schema, step4Schema, step5Schema, step6Schema,
  isLisaEligible, needsAllocationStep,
} from '@/schemas/lisa-transfer'

import { useVisibleSteps, useVisibleFields } from '@/hooks/useConditionals'
import { useFormDraft } from '@/hooks/useFormDraft'
import { useApp } from '@/contexts/AppContext'
import type { FieldConfig, FormValues } from '@/types/form'

import s from './Form.module.css'

// Map step index to schema (visible steps only, so we index after filtering)
function getStepSchema(stepId: string, values: FormValues) {
  switch (stepId) {
    case 'personal':          return step1Schema
    case 'contact':           return step2Schema
    case 'current-isa':       return step3Schema
    case 'transfer-details':  return step4Schema(values)
    case 'allocation':        return step5Schema
    case 'declaration':       return step6Schema
    default:                  return z.object({})
  }
}

function FieldRenderer({ field, values }: { field: FieldConfig, values: FormValues }) {
  const hint = typeof field.hint === 'function' ? field.hint(values) : field.hint
  const tooltip = typeof field.tooltip === 'function' ? field.tooltip(values) : field.tooltip

  const props: any = { ...field, hint, tooltip }

  switch (field.type) {
    case 'text':          return <TextField   {...props} />
    case 'email':         return <TextField   {...props} type="email" />
    case 'tel':           return <TextField   {...props} type="tel" />
    case 'currency':      return <CurrencyField {...props} />
    case 'date-of-birth': return <DateOfBirthField {...props} />
    case 'ni-number':     return <NINumberField {...props} />
    case 'sort-code':     return <SortCodeField {...props} />
    case 'select':        return <SelectField  {...props} />
    case 'radio':         return <RadioGroupField {...props} />
    case 'checkbox':      return <CheckboxField {...props} />
    case 'signature':     return <SignatureField {...props} />
    case 'file-upload':   return <FileUploadField {...props} />
    case 'legal-copy':    return <LegalCopyBlock {...props} />
    case 'address-lookup':return <AddressLookupField {...props} />
    case 'provider-lookup':return <ProviderLookupField {...props} />
    default:              return null
  }
}

type Screen = 'form' | 'recap' | 'success'

function RecapStepSection({
  step,
  stepIndex,
  allValues,
  onEdit,
}: {
  step: import('@/types/form').StepConfig
  stepIndex: number
  allValues: FormValues
  onEdit: (i: number) => void
}) {
  const { isLoggedIn } = useApp()
  const fields = useVisibleFields(step.fields, allValues)
  const editableFields = fields.filter((f) => f.type !== 'legal-copy')
  if (editableFields.length === 0) return null
  
  const stepTitle = typeof step.title === 'function' ? step.title(allValues, { isLoggedIn }) : step.title

  return (
    <div className={s.recapSection}>
      <div className={s.recapHeader}>
        <h2 className={s.recapTitle}>{stepTitle}</h2>
        <button
          type="button"
          className={s.recapEdit}
          onClick={() => onEdit(stepIndex)}
          aria-label={`Edit ${stepTitle}`}
        >
          <Pencil size={13} />
          Edit
        </button>
      </div>
      <dl className={s.recapList}>
        {editableFields.map((field) => {
          if (field.type === 'date-of-birth') {
            const d = allValues[`${field.id}Day`]
            const m = allValues[`${field.id}Month`]
            const y = allValues[`${field.id}Year`]
            return (
              <div key={field.id} className={s.recapRow}>
                <dt className={s.recapDt}>{field.label}</dt>
                <dd className={s.recapDd}>{d && m && y ? `${d}/${m}/${y}` : '—'}</dd>
              </div>
            )
          }
          if (field.type === 'checkbox') {
            return (
              <div key={field.id} className={s.recapRow}>
                <dt className={s.recapDt}>{field.label}</dt>
                <dd className={s.recapDd}>{allValues[field.id] ? 'Accepted' : 'Not accepted'}</dd>
              </div>
            )
          }
          if (field.type === 'file-upload') {
            const files = allValues[field.id] as File[] | undefined
            return (
              <div key={field.id} className={s.recapRow}>
                <dt className={s.recapDt}>{field.label}</dt>
                <dd className={s.recapDd}>{files?.length ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'None uploaded'}</dd>
              </div>
            )
          }
          const raw = allValues[field.id]
          if (field.type === 'signature' && typeof raw === 'string' && raw.startsWith('data:image')) {
            return (
              <div key={field.id} className={s.recapRow}>
                <dt className={s.recapDt}>{field.label}</dt>
                <dd className={s.recapDd}>
                  <img src={raw} alt="Signature" style={{ height: '40px', objectFit: 'contain' }} />
                </dd>
              </div>
            )
          }
          let display = raw != null && raw !== '' ? String(raw) : '—'
          if (field.type === 'radio' || field.type === 'select') {
            display = field.options?.find((o) => o.value === raw)?.label ?? display
          }
          if (field.type === 'currency' && raw) display = `£${display}`
          return (
            <div key={field.id} className={s.recapRow}>
              <dt className={s.recapDt}>{field.label}</dt>
              <dd className={s.recapDd}>
                {field.type === 'signature' && display !== '—' ? (
                  <span style={{ fontFamily: 'Dancing Script, cursive', fontSize: '1.2em' }}>{display}</span>
                ) : display}
              </dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}

export default function Form() {
  const { formId } = useParams<{ formId: string }>()
  const config = lisaTransferConfig // extend: look up by formId when you have multiple forms
  const draft = useFormDraft(config.id)

  const [currentStepIdx, setCurrentStepIdx] = useState(0)
  const [completedUpTo, setCompletedUpTo] = useState(0)
  const [screen, setScreen] = useState<Screen>('form')
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [demoOpen, setDemoOpen] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)
  const liveRef = useRef<HTMLDivElement>(null)
  const statusId = useId()

  const methods = useForm<FormValues>({
    mode: 'onBlur',
    defaultValues: draft.load()?.values ?? {},
  })

  const allValues = methods.watch()
  const { isLoggedIn } = useApp()
  const visibleSteps = useVisibleSteps(config.steps, allValues, { isLoggedIn })
  const currentStep  = visibleSteps[currentStepIdx]
  const visibleFields = useVisibleFields(currentStep?.fields ?? [], allValues)

  const stepSchema = currentStep ? getStepSchema(currentStep.id, allValues) : z.object({})

  // Auto-save on change
  useEffect(() => {
    const sub = methods.watch((values) => {
      draft.save(values as FormValues, currentStepIdx)
      setSavedAt(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }))
    })
    return () => sub.unsubscribe()
  }, [methods, currentStepIdx, draft])

  const focusStepHeading = useCallback(() => {
    requestAnimationFrame(() => stepHeadingRef.current?.focus())
  }, [])

  const goToStep = useCallback((index: number) => {
    setCurrentStepIdx(index)
    focusStepHeading()
  }, [focusStepHeading])

  const handleNext: SubmitHandler<FormValues> = async () => {
    // Validate only current step's visible fields
    const stepValues: Record<string, unknown> = {}
    visibleFields.forEach((f) => {
      if (f.type === 'date-of-birth') {
        stepValues[`${f.id}Day`]   = allValues[`${f.id}Day`]
        stepValues[`${f.id}Month`] = allValues[`${f.id}Month`]
        stepValues[`${f.id}Year`]  = allValues[`${f.id}Year`]
      } else {
        stepValues[f.id] = allValues[f.id]
      }
    })

    const result = await (stepSchema as z.ZodObject<z.ZodRawShape>).safeParseAsync(stepValues)
    if (!result.success) {
      result.error.errors.forEach((err) => {
        const field = err.path[0] as string
        methods.setError(field, { message: err.message })
      })
      // Announce error count to screen readers
      const count = result.error.errors.length
      if (liveRef.current) {
        liveRef.current.textContent = `${count} error${count > 1 ? 's' : ''}. Please check your answers.`
      }
      return
    }

    if (liveRef.current) liveRef.current.textContent = ''

    const nextIdx = currentStepIdx + 1
    if (nextIdx >= visibleSteps.length) {
      setScreen('recap')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      setCompletedUpTo(Math.max(completedUpTo, currentStepIdx + 1))
      setCurrentStepIdx(nextIdx)
      focusStepHeading()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleBack = () => {
    if (currentStepIdx === 0) return
    setCurrentStepIdx((i) => i - 1)
    focusStepHeading()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async () => {
    setSubmitError(null)
    // In production: POST to API. For the POC, simulate a network delay.
    await new Promise((r) => setTimeout(r, 1200))
    draft.clear()
    setScreen('success')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const applyDemo = (scenarioId: string) => {
    const scenario = demoScenarios.find((d) => d.id === scenarioId)
    if (!scenario) return
    methods.reset(scenario.values)
    setCompletedUpTo(visibleSteps.length)
    setDemoOpen(false)
  }

  const clearDemo = () => {
    methods.reset({})
    setCompletedUpTo(0)
    setCurrentStepIdx(0)
    setDemoOpen(false)
    draft.clear()
  }

  // LISA eligibility warning
  const dobYear = allValues.dateOfBirthYear as string | undefined
  const eligible = dobYear ? isLisaEligible(allValues) : true

  if (screen === 'success') {
    return (
      <div className={s.page}>
        <AppHeader />
        <main className={s.successWrap}>
          <div className={s.successIcon} aria-hidden="true">
            <Check size={28} strokeWidth={2.5} />
          </div>
          <h1 className={s.successTitle}>Transfer submitted</h1>
          <p className={s.successBody}>
            We've received your request to transfer your ISA. We'll contact your current
            provider and keep you updated by email. Most transfers complete within 15–30 working days.
          </p>
          <p className={s.refLine}>Reference: <code>REF-{Date.now().toString(36).toUpperCase()}</code></p>
          <Link to="/">
            <Button variant="secondary">Back to the hub</Button>
          </Link>
        </main>
      </div>
    )
  }

  if (screen === 'recap') {
    return (
      <div className={s.page}>
        <AppHeader />
        <main className={s.shell}>
          <div className={s.sidebar}>
            <ProgressRail
              steps={visibleSteps.map(s => ({
                id: s.id,
                title: typeof s.title === 'function' ? s.title(allValues, { isLoggedIn }) : s.title
              }))}
              current={currentStepIdx}
              onJump={goToStep}
              completedUpTo={completedUpTo}
            />
          </div>
          <div className={s.content}>
            <div className={s.stepEnter}>
              <div className={s.stepHead}>
                <p className={s.stepEyebrow}>Review your answers</p>
                <h1 ref={stepHeadingRef} tabIndex={-1} className={s.stepTitle}>
                  Check everything before you submit
                </h1>
              </div>
              <div className={s.recapSections}>
                {visibleSteps.map((step, i) => (
                  <RecapStepSection
                    key={step.id}
                    step={step}
                    stepIndex={i}
                    allValues={allValues}
                    onEdit={(index) => {
                      setCurrentStepIdx(index)
                      setScreen('form')
                    }}
                  />
                ))}
              </div>
              {submitError && <Callout variant="error" title="Submission failed">{submitError}</Callout>}
              <div className={s.actions}>
                <Button variant="secondary" onClick={() => setScreen('form')}>
                  Back to form
                </Button>
                <Button onClick={handleSubmit}>
                  Submit transfer request
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (!currentStep) return null

  return (
    <div className={s.page}>
      <div ref={liveRef} role="status" aria-live="polite" aria-atomic="true" className="sr-only" />
      <AppHeader
        right={
          <div className={s.headerRight}>
            {savedAt && <span className={s.savedAt}>Saved {savedAt}</span>}
            <div className={s.demoWrap}>
              <Button
                variant="secondary"
                size="sm"
                iconLeft={<Zap size={14} />}
                onClick={() => setDemoOpen((o) => !o)}
                aria-expanded={demoOpen}
                aria-haspopup="listbox"
              >
                Demo
              </Button>
              {demoOpen && (
                <div className={s.demoMenu} role="listbox" aria-label="Demo scenarios">
                  {demoScenarios.map((sc) => (
                    <button
                      key={sc.id}
                      role="option"
                      aria-selected={false}
                      className={s.demoItem}
                      onClick={() => applyDemo(sc.id)}
                    >
                      <span className={s.demoLabel}>{sc.label}</span>
                      <span className={s.demoDesc}>{sc.description}</span>
                    </button>
                  ))}
                  <button className={`${s.demoItem} ${s.demoReset}`} onClick={clearDemo}>
                    <RotateCcw size={13} />
                    Clear the form
                  </button>
                </div>
              )}
            </div>
          </div>
        }
      />

      <main className={s.shell}>
        <div className={s.sidebar}>
          <ProgressRail
            steps={visibleSteps.map(s => ({
              id: s.id,
              title: typeof s.title === 'function' ? s.title(allValues, { isLoggedIn }) : s.title
            }))}
            current={currentStepIdx}
            onJump={goToStep}
            completedUpTo={completedUpTo}
          />
        </div>

        <FormProvider {...methods}>
          <form
            noValidate
            onSubmit={methods.handleSubmit(handleNext)}
            className={s.content}
            aria-labelledby={statusId}
          >
            <div key={currentStep.id} className={s.stepEnter}>
              {currentStep.greeting && (
                <h2 className={s.stepGreeting}>
                  {typeof currentStep.greeting === 'function' 
                    ? currentStep.greeting(allValues, { isLoggedIn }) 
                    : currentStep.greeting}
                </h2>
              )}
              <div className={s.stepHead}>
                <div className={s.stepEyebrowWrapper}>
                  <p className={s.stepEyebrow}>
                    Step {currentStepIdx + 1} of {visibleSteps.length}
                  </p>
                  <div className={s.mobileProgress} aria-hidden="true">
                    <div 
                      className={s.mobileProgressBar} 
                      style={{ width: `${Math.max(5, ((currentStepIdx + 1) / visibleSteps.length) * 100)}%` }} 
                    />
                  </div>
                </div>
                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className={s.stepTitle}
                  id={statusId}
                >
                  {typeof currentStep.title === 'function' ? currentStep.title(allValues, { isLoggedIn }) : currentStep.title}
                </h1>
                {currentStep.description && (
                  <p className={s.stepDesc}>
                    {typeof currentStep.description === 'function' ? currentStep.description(allValues, { isLoggedIn }) : currentStep.description}
                  </p>
                )}
              </div>

              {currentStep.id === 'personal' && dobYear && !eligible && (
                <Callout variant="warning" title="LISA eligibility">
                  You must be aged 18–39 to open or contribute to a Lifetime ISA. Based on
                  your date of birth you may not be eligible. Please check before continuing.
                </Callout>
              )}

              <div className={s.fields}>
                {visibleFields.map((field) => (
                  <div key={field.id} className={s.fieldCell} style={{ '--span': field.gridSpan || 12 } as React.CSSProperties}>
                    <FieldRenderer field={field} values={allValues} />
                  </div>
                ))}
              </div>

              <div className={s.actions}>
                {currentStepIdx > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    iconLeft={<ChevronLeft size={16} />}
                    onClick={handleBack}
                  >
                    Back
                  </Button>
                )}
                <Button
                  type="submit"
                  iconRight={currentStepIdx < visibleSteps.length - 1 ? <ChevronRight size={16} /> : undefined}
                >
                  {currentStepIdx < visibleSteps.length - 1 ? 'Continue' : 'Review answers'}
                </Button>
              </div>
            </div>
          </form>
        </FormProvider>
      </main>
    </div>
  )
}
