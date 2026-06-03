import { FormProvider, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { Button } from '@/components/ui/Button'
import { Callout } from '@/components/ui/Callout'
import {
  TextField, CurrencyField, DateOfBirthField, NINumberField,
  SortCodeField, SelectField, RadioGroupField, CheckboxField,
  SignatureField, LegalCopyBlock,
} from '@/components/fields'
import s from './ComponentLibrary.module.css'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={s.section}>
      <h2 className={s.sectionTitle}>{title}</h2>
      <div className={s.sectionBody}>{children}</div>
    </section>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={s.row}>
      <p className={s.rowLabel}>{label}</p>
      <div className={s.rowContent}>{children}</div>
    </div>
  )
}

export default function ComponentLibrary() {
  const methods = useForm({
    defaultValues: {
      textExample: '',
      textFilled: 'Pre-filled value',
      emailExample: '',
      currencyExample: '',
      dobExample: '',
      niExample: '',
      sortCodeExample: '',
      selectExample: '',
      radioExample: '',
      checkboxExample: false,
      signatureExample: '',
    },
  })

  return (
    <div className={s.page}>
      <AppHeader right={
        <Link to="/">
          <Button variant="ghost" size="sm">← Back to hub</Button>
        </Link>
      } />

      <main className={s.wrap}>
        <div className={s.hero}>
          <p className={s.eyebrow}>Foundation</p>
          <h1 className={s.title}>Component library</h1>
          <p className={s.desc}>
            The reusable building blocks. Every form is assembled from these components.
            All states are shown — default, focus, filled, error, and disabled.
          </p>
        </div>

        <FormProvider {...methods}>
          <form noValidate onSubmit={(e) => e.preventDefault()}>

            <Section title="Buttons">
              <Row label="Variants">
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <Button variant="primary">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Danger</Button>
                </div>
              </Row>
              <Row label="Sizes">
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Button size="sm">Small</Button>
                  <Button size="md">Medium</Button>
                  <Button size="lg">Large</Button>
                </div>
              </Row>
              <Row label="States">
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <Button loading>Loading</Button>
                  <Button disabled>Disabled</Button>
                </div>
              </Row>
            </Section>

            <Section title="Text input">
              <Row label="Default">
                <TextField id="textExample" label="Full name" hint="As it appears on your passport" required />
              </Row>
              <Row label="Filled">
                <TextField id="textFilled" label="Full name" />
              </Row>
              <Row label="Email">
                <TextField id="emailExample" label="Email address" type="email" required autoComplete="email" />
              </Row>
            </Section>

            <Section title="Currency input">
              <Row label="With prefix">
                <CurrencyField id="currencyExample" label="Transfer amount" hint="Minimum £1" required prefix="£" />
              </Row>
            </Section>

            <Section title="Date of birth">
              <Row label="3-field pattern">
                <DateOfBirthField id="dateOfBirth" label="Date of birth" hint="For example, 27 3 1990" required />
              </Row>
            </Section>

            <Section title="National Insurance number">
              <Row label="Masked mono field">
                <NINumberField id="niExample" label="National Insurance number" hint="For example, QQ 12 34 56 C" required />
              </Row>
            </Section>

            <Section title="Sort code">
              <Row label="3-segment input">
                <SortCodeField id="sortCodeExample" label="Sort code" hint="On your bank statement or card" required />
              </Row>
            </Section>

            <Section title="Select">
              <Row label="Radix dropdown">
                <SelectField id="selectExample" label="ISA type" required options={[
                  { value: 'cash', label: 'Cash ISA' },
                  { value: 'stocks', label: 'Stocks and Shares ISA' },
                  { value: 'innovative', label: 'Innovative Finance ISA' },
                ]} />
              </Row>
            </Section>

            <Section title="Radio group">
              <Row label="Card-style options">
                <RadioGroupField id="radioExample" label="Transfer scope" required options={[
                  { value: 'all', label: 'Transfer everything — the full balance' },
                  { value: 'partial', label: 'Transfer a specific amount' },
                ]} />
              </Row>
            </Section>

            <Section title="Checkbox">
              <Row label="Declaration acceptance">
                <CheckboxField id="checkboxExample" label="I confirm the information above is accurate to the best of my knowledge" required />
              </Row>
            </Section>

            <Section title="Signature">
              <Row label="Typed declaration">
                <SignatureField id="signatureExample" label="Your signature" hint="Type your full legal name" required />
              </Row>
            </Section>

            <Section title="Legal copy block">
              <Row label="Regulatory text">
                <LegalCopyBlock
                  label="Declaration"
                  content={`I declare that the information provided is accurate and complete to the best of my knowledge.

• I authorise Hargreaves Lansdown to process this transfer on my behalf.
• I understand this action cannot be reversed once initiated.
• I confirm I have read the Key Features Document.`}
                />
              </Row>
            </Section>

            <Section title="Callouts">
              <Row label="Info">
                <Callout variant="info" title="Processing time">Most ISA transfers complete within 15–30 working days.</Callout>
              </Row>
              <Row label="Warning">
                <Callout variant="warning" title="LISA eligibility">You must be aged 18–39 to contribute to a Lifetime ISA.</Callout>
              </Row>
              <Row label="Success">
                <Callout variant="success" title="Transfer received">Your request has been submitted successfully.</Callout>
              </Row>
              <Row label="Error">
                <Callout variant="error" title="Something went wrong">We could not submit your transfer. Please try again.</Callout>
              </Row>
            </Section>

          </form>
        </FormProvider>
      </main>
    </div>
  )
}
