import type { FormConfig, FormValues } from '@/types/form'
import { needsAllocationStep } from '@/schemas/lisa-transfer'

export const lisaTransferConfig: FormConfig = {
  id: 'lisa-transfer',
  title: 'Transfer an ISA to your Lifetime ISA',
  subtitle: 'Transfer an existing ISA into your Hargreaves Lansdown Lifetime ISA.',
  steps: [
    {
      id: 'personal',
      title: 'Personal details',
      description: 'We need this to verify your identity with HMRC.',
      condition: (_, auth) => !auth?.isLoggedIn,
      fields: [
        {
          id: 'title',
          type: 'select',
          label: 'Title',
          required: true,
          gridSpan: 2,
          options: [
            { value: 'mr', label: 'Mr' },
            { value: 'mrs', label: 'Mrs' },
            { value: 'ms', label: 'Ms' },
            { value: 'miss', label: 'Miss' },
            { value: 'dr', label: 'Dr' },
            { value: 'prof', label: 'Prof' },
            { value: 'rev', label: 'Rev' },
            { value: 'other', label: 'Other' },
          ],
        },
        { id: 'firstName', type: 'text', label: 'First name', required: true, autoComplete: 'given-name', gridSpan: 5 },
        { id: 'lastName',  type: 'text', label: 'Last name',  required: true, autoComplete: 'family-name', gridSpan: 5 },
        {
          id: 'dateOfBirth',
          type: 'date-of-birth',
          label: 'Date of birth',
          hint: 'For example, 27 3 1990',
          required: true,
        },
        {
          id: 'niNumber',
          type: 'ni-number',
          label: 'National Insurance number',
          hint: "It's on your National Insurance card, benefit letter, payslip or P60. For example, QQ 12 34 56 C",
          required: true,
          autoComplete: 'off',
        },
      ],
    },
    {
      id: 'contact',
      title: 'Contact details',
      description: 'Where should we send updates about your transfer?',
      condition: (_, auth) => !auth?.isLoggedIn,
      fields: [
        { id: 'email', type: 'email', label: 'Email address', required: true, autoComplete: 'email', gridSpan: 6 },
        { id: 'phone', type: 'tel',   label: 'Phone number',  required: true, autoComplete: 'tel', gridSpan: 6,
          hint: 'We may call you if we need to discuss your transfer.' },
        { 
          id: 'addressLookup', 
          type: 'address-lookup', 
          label: 'Find your address',
          condition: (v: FormValues) => v.addressMode !== 'manual' && v.addressMode !== 'selected'
        },
        { 
          id: 'addressLine1', type: 'text', label: 'Address line 1', required: true, autoComplete: 'address-line1',
          condition: (v: FormValues) => v.addressMode === 'manual' || v.addressMode === 'selected' 
        },
        { 
          id: 'addressLine2', type: 'text', label: 'Address line 2', autoComplete: 'address-line2',
          condition: (v: FormValues) => v.addressMode === 'manual' || v.addressMode === 'selected' 
        },
        { 
          id: 'town', type: 'text', label: 'Town or city', required: true, autoComplete: 'address-level2', gridSpan: 6,
          condition: (v: FormValues) => v.addressMode === 'manual' || v.addressMode === 'selected' 
        },
        { 
          id: 'county', type: 'text', label: 'County', autoComplete: 'address-level1', gridSpan: 6,
          condition: (v: FormValues) => v.addressMode === 'manual' || v.addressMode === 'selected' 
        },
        { 
          id: 'postcode', type: 'text', label: 'Postcode', required: true, autoComplete: 'postal-code', gridSpan: 6,
          hint: 'For example, SW1A 1AA',
          condition: (v: FormValues) => v.addressMode === 'manual' || v.addressMode === 'selected' 
        },
      ],
    },
    {
      id: 'current-isa',
      greeting: (_, auth) => auth?.isLoggedIn ? 'Hey James 👋' : undefined,
      title: 'Your current ISA',
      description: (_, auth) => auth?.isLoggedIn ? "Let's get your ISA migrated to Hargreaves Lansdown. What type is it?" : 'Tell us about the ISA you want to transfer from.',
      fields: [
        {
          id: 'isaType',
          type: 'radio',
          label: 'What type of ISA is it?',
          required: true,
          options: [
            { value: 'cash',             label: 'Cash ISA' },
            { value: 'stocks-shares',    label: 'Stocks and Shares ISA' },
            { value: 'innovative-finance', label: 'Innovative Finance ISA' },
          ],
        },
        { id: 'providerName',     type: 'provider-lookup', label: 'ISA provider name', required: true,
          hint: 'The name of the bank, building society, or investment firm holding your ISA.' },
        { 
          id: 'accountReference', 
          type: 'text', 
          label: 'Account reference', 
          required: true, 
          gridSpan: 12,
          hint: (v: import('@/types/form').FormValues) => {
            const p = v.providerName as string | undefined;
            if (p === 'Hargreaves Lansdown') return 'Starts with HL followed by 6 digits.'
            if (p === 'Vanguard') return 'Usually an 8 digit account number.'
            if (p === 'Nutmeg') return 'Starts with NUT followed by 7 digits.'
            if (p === 'Moneybox') return 'Usually a 10 digit number.'
            return 'Check your latest statement if you are unsure.'
          },
          tooltip: (v: import('@/types/form').FormValues) => {
            const p = v.providerName as string | undefined;
            if (p === 'Hargreaves Lansdown') return 'Your HL client number, found when you log in.'
            if (p === 'Moneybox') return 'Your 10-digit Moneybox ID.'
            return 'This is usually an 8-10 digit number found on your ISA statement.'
          }
        },
      ],
    },
    {
      id: 'transfer-details',
      title: 'Transfer details',
      description: 'Choose how much to transfer and any account details we need.',
      fields: [
        {
          id: 'transferScope',
          type: 'radio',
          label: 'How much would you like to transfer?',
          required: true,
          options: [
            { value: 'all',     label: 'Transfer everything — the full balance' },
            { value: 'partial', label: 'Transfer a specific amount' },
          ],
        },
        {
          id: 'transferAmount',
          type: 'currency',
          label: 'How much would you like to transfer?',
          required: true,
          prefix: '£',
          hint: 'Enter the amount in pounds. The minimum transfer is £1.',
          condition: (v: FormValues) => v.transferScope === 'partial',
        },
        {
          id: 'stocksTransferType',
          type: 'radio',
          label: 'What would you like to transfer?',
          required: true,
          hint: 'Transferring stock in-specie can take longer than transferring as cash.',
          options: [
            { value: 'cash-only',     label: 'Transfer as cash — sell my investments and transfer the proceeds' },
            { value: 'in-specie',     label: 'Transfer my actual investments (in-specie)' },
            { value: 'cash-and-stock', label: 'A mix of cash and investments' },
          ],
          condition: (v: FormValues) => v.isaType === 'stocks-shares',
        },
        {
          id: 'sortCode',
          type: 'sort-code',
          label: 'Sort code',
          required: true,
          hint: 'The sort code of the account holding your ISA.',
          condition: (v: FormValues) => v.isaType === 'cash' || v.isaType === 'stocks-shares',
        },
        {
          id: 'bankAccountNumber',
          type: 'text',
          label: 'Bank account number',
          required: true,
          hint: '8-digit number — found on your bank statement or card.',
          autoComplete: 'off',
          condition: (v: FormValues) => v.isaType === 'cash' || v.isaType === 'stocks-shares',
        },
      ],
    },
    {
      id: 'allocation',
      title: 'LISA allocation',
      description: 'Your transfer is over £4,000 — the annual LISA allowance. Tell us how to split it.',
      condition: (v: FormValues) => needsAllocationStep(v),
      fields: [
        {
          id: 'lisaAllocation',
          type: 'currency',
          label: 'How much should go into your Lifetime ISA?',
          required: true,
          prefix: '£',
          hint: 'You can put up to £4,000 per year into your LISA.',
        },
        {
          id: 'remainderDecision',
          type: 'radio',
          label: 'What should we do with the remaining balance?',
          required: true,
          options: [
            { value: 'hl-isa',   label: 'Transfer to my HL Stocks and Shares ISA' },
            { value: 'hl-cash',  label: 'Transfer to my HL Cash ISA' },
            { value: 'return',   label: 'Return it to my current provider' },
          ],
        },
      ],
    },
    {
      id: 'declaration',
      title: 'Declaration',
      description: 'Please read this carefully before signing.',
      fields: [
        {
          id: 'declarationCopy',
          type: 'legal-copy',
          label: 'Declaration',
          content: `I declare that:

• I am the beneficial owner of the ISA being transferred and all information given is accurate and complete to the best of my knowledge.
• I have read the Key Features Document and understand the risks of a Lifetime ISA, including the 25% government withdrawal charge.
• I authorise Hargreaves Lansdown to request the transfer of my ISA on my behalf.
• I understand the transfer cannot be reversed once initiated and that market movements may affect the value if transferring in-specie.
• I confirm I am aged 18–39 and a UK resident for the purposes of LISA eligibility.
• Hargreaves Lansdown Asset Management Ltd is authorised and regulated by the Financial Conduct Authority.`,
        },
        {
          id: 'declarationAccepted',
          type: 'checkbox',
          label: 'I have read and accept the declaration above',
          required: true,
        },
        {
          id: 'signatureName',
          type: 'signature',
          label: 'Your signature',
          hint: 'Type your full legal name. This acts as your digital signature.',
          required: true,
        },
      ],
    },
  ],
}
