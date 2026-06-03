import { z } from 'zod'

export const niNumber = () =>
  z.string()
    .min(1, 'Enter your National Insurance number')
    .regex(/^[A-Z]{2}(?:\s*\d){6}\s*[A-D]$/i, 'Enter a valid National Insurance number, for example QQ 12 34 56 C')

export const ukSortCode = () =>
  z.string()
    .min(1, 'Enter a sort code')
    .regex(/^\d{2}-\d{2}-\d{2}$/, 'Enter a sort code in the format 00-00-00')

export const ukPostcode = () =>
  z.string()
    .min(1, 'Enter a postcode')
    .regex(/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i, 'Enter a valid UK postcode')

export const ukDate = () =>
  z.string().min(1, 'Enter a date').refine((val) => {
    const d = new Date(val)
    return !isNaN(d.getTime())
  }, 'Enter a valid date')

export const currency = (opts: { min?: number; max?: number; label?: string } = {}) => {
  const { min = 0, max, label = 'Amount' } = opts
  return z.string()
    .min(1, `Enter ${label.toLowerCase()}`)
    .refine((val) => {
      const n = parseFloat(val.replace(/[£,]/g, ''))
      return !isNaN(n)
    }, 'Enter a valid amount')
    .refine((val) => {
      const n = parseFloat(val.replace(/[£,]/g, ''))
      return n >= min
    }, `${label} must be £${min.toLocaleString()} or more`)
    .refine((val) => {
      if (max === undefined) return true
      const n = parseFloat(val.replace(/[£,]/g, ''))
      return n <= max
    }, max !== undefined ? `${label} must be £${max.toLocaleString()} or less` : '')
}

export const requiredString = (message = 'This field is required') =>
  z.string().min(1, message)

export const requiredSelect = (message = 'Select an option') =>
  z.string().min(1, message)
