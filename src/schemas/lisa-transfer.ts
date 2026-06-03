import { z } from 'zod'
import { niNumber, ukSortCode, currency, requiredString, requiredSelect } from './shared'
import type { FormValues } from '@/types/form'

// Step 1: Personal details
export const step1Schema = z.object({
  title:       requiredSelect('Select a title'),
  firstName:   requiredString('Enter your first name'),
  lastName:    requiredString('Enter your last name'),
  dateOfBirthDay:   requiredString('Enter your day of birth'),
  dateOfBirthMonth: requiredString('Enter your month of birth'),
  dateOfBirthYear:  requiredString('Enter your year of birth').refine(
    (v) => {
      const year = parseInt(v, 10)
      const now = new Date().getFullYear()
      return year >= 1900 && year <= now - 18
    },
    'You must be 18 or older to use this service'
  ),
  niNumber: niNumber(),
})

// Step 2: Contact & address
export const step2Schema = z.object({
  email:        z.string().min(1, 'Enter your email address').email('Enter a valid email address'),
  phone:        z.string().min(1, 'Enter your phone number').regex(/^[0-9\s\+\-\(\)]{7,}$/, 'Enter a valid phone number'),
  addressLine1: requiredString('Enter the first line of your address'),
  addressLine2: z.string().optional(),
  town:         requiredString('Enter your town or city'),
  county:       z.string().optional(),
  postcode:     z.string().min(1, 'Enter your postcode').regex(/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i, 'Enter a valid UK postcode'),
})

// Step 3: Current ISA details
export const step3Schema = z.object({
  isaType:         requiredSelect('Select your ISA type'),
  providerName:    requiredString('Enter your current ISA provider name'),
  accountReference: requiredString('Enter your account reference or number'),
}).superRefine((data, ctx) => {
  const p = data.providerName
  const ref = data.accountReference
  
  if (p === 'Hargreaves Lansdown' && !/^HL\d{6}$/i.test(ref)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Hargreaves Lansdown reference must be HL followed by 6 digits',
      path: ['accountReference'],
    })
  }
  if (p === 'Vanguard' && !/^\d{8}$/.test(ref)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Vanguard account numbers must be exactly 8 digits',
      path: ['accountReference'],
    })
  }
  if (p === 'Nutmeg' && !/^NUT\d{7}$/i.test(ref)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Nutmeg reference must be NUT followed by 7 digits',
      path: ['accountReference'],
    })
  }
  if (p === 'Moneybox' && !/^\d{10}$/.test(ref)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Moneybox reference must be exactly 10 digits',
      path: ['accountReference'],
    })
  }
})

// Step 4: Transfer details
export const step4Schema = (values: FormValues) => {
  const isaType = values.isaType as string
  return z.object({
    transferScope: requiredSelect('Select how much to transfer'),
    transferAmount: values.transferScope === 'partial'
      ? currency({ min: 1, label: 'Transfer amount' })
      : z.string().optional(),
    // Only for Stocks & Shares ISA
    stocksTransferType: isaType === 'stocks-shares'
      ? requiredSelect('Select what to transfer')
      : z.string().optional(),
    sortCode: (isaType === 'cash' || isaType === 'stocks-shares')
      ? ukSortCode()
      : z.string().optional(),
    bankAccountNumber: (isaType === 'cash' || isaType === 'stocks-shares')
      ? requiredString('Enter your bank account number').regex(/^\d{8}$/, 'Enter a valid 8-digit account number')
      : z.string().optional(),
  })
}

// Step 5: Allocation (conditional — only when transfer > £4,000 and Stocks & Shares)
export const step5Schema = z.object({
  lisaAllocation:    currency({ min: 1, max: 4000, label: 'LISA allocation' }),
  remainderDecision: requiredSelect('Select what to do with the remainder'),
})

// Step 6: Declaration
export const step6Schema = z.object({
  declarationAccepted: z.boolean().refine((v) => v === true, 'You must accept the declaration to continue'),
  signatureName: requiredString('Enter your full name to sign'),
})

// Helpers
export const isLisaEligible = (values: FormValues): boolean => {
  const year = parseInt(values.dateOfBirthYear as string ?? '0', 10)
  const age = new Date().getFullYear() - year
  return age >= 18 && age <= 39
}

export const needsAllocationStep = (values: FormValues): boolean => {
  const amount = parseFloat(String(values.transferAmount ?? '0').replace(/[£,]/g, ''))
  return values.transferScope === 'partial' && amount > 4000
}

export const schemaVersion = '1.0.0'
