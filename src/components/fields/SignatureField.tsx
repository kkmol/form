import { useState, useRef, useEffect } from 'react'
import { useFormContext } from 'react-hook-form'
import { AlertCircle } from 'lucide-react'
import type { FieldConfig } from '@/types/form'
import s from './fields.module.css'

type Props = Pick<FieldConfig, 'id' | 'label' | 'hint' | 'required'>

export function SignatureField({ id, label, hint, required }: Props) {
  const { register, setValue, watch, formState: { errors } } = useFormContext()
  const [mode, setMode] = useState<'draw' | 'type'>('draw')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const lastPos = useRef<{ x: number; y: number } | null>(null)
  const hasDrawn = useRef(false)

  const error = errors[id]
  const errorId = `${id}-error`
  const hintId  = hint ? `${id}-hint` : undefined
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  const value = watch(id)

  // Canvas init
  useEffect(() => {
    if (mode !== 'draw') return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    // Setup for retina displays
    const rect = canvas.parentElement!.getBoundingClientRect()
    const scale = window.devicePixelRatio || 1
    canvas.width = rect.width * scale
    canvas.height = 140 * scale
    
    ctx.scale(scale, scale)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#0F6479'
    ctx.lineWidth = 3

    // Restore previous drawing if it was a dataURL
    if (value && value.startsWith('data:image')) {
      const img = new Image()
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, 140)
        hasDrawn.current = true
      }
      img.src = value
    }
  }, [mode]) // intentional: re-init when mode changes

  const getCoordinates = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    }
  }

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.setPointerCapture(e.pointerId)
    setIsDrawing(true)
    hasDrawn.current = true
    const pos = getCoordinates(e)
    lastPos.current = pos
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.beginPath()
    ctx.moveTo(pos.x, pos.y)
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
  }

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !lastPos.current) return
    
    const pos = getCoordinates(e)
    ctx.beginPath()
    ctx.moveTo(lastPos.current.x, lastPos.current.y)
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
    lastPos.current = pos
  }

  const stopDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    setIsDrawing(false)
    lastPos.current = null
    const canvas = canvasRef.current
    if (canvas) {
      canvas.releasePointerCapture(e.pointerId)
      if (hasDrawn.current) {
        setValue(id, canvas.toDataURL(), { shouldValidate: true })
      }
    }
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) {
      const scale = window.devicePixelRatio || 1
      ctx.clearRect(0, 0, canvas.width / scale, canvas.height / scale)
    }
    hasDrawn.current = false
    setValue(id, '', { shouldValidate: true })
  }

  const toggleMode = () => {
    setMode(mode === 'draw' ? 'type' : 'draw')
    setValue(id, '', { shouldValidate: true })
    if (mode === 'type') hasDrawn.current = false
  }

  return (
    <div className={s.field}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <label htmlFor={id} className={s.label}>
          {label}
          {required && <span className={s.required} aria-hidden="true">*</span>}
        </label>
        <button type="button" onClick={toggleMode} className={s.signatureModeBtn}>
          {mode === 'draw' ? 'Type signature instead' : 'Draw signature instead'}
        </button>
      </div>
      
      {hint && <span id={hintId} className={s.hint}>{hint}</span>}
      
      <div className={`${s.signatureBox} ${error ? s.inputError : ''}`}>
        {mode === 'draw' ? (
          <div className={s.signatureCanvasWrap}>
            <button type="button" onClick={clearCanvas} className={s.signatureClear}>Clear</button>
            <canvas
              ref={canvasRef}
              onPointerDown={startDrawing}
              onPointerMove={draw}
              onPointerUp={stopDrawing}
              onPointerCancel={stopDrawing}
              className={s.signatureCanvas}
              aria-label="Draw your signature here"
            />
            {/* Hidden input for RHF registration when in draw mode */}
            <input type="hidden" {...register(id)} />
          </div>
        ) : (
          <input
            id={id}
            type="text"
            spellCheck={false}
            autoComplete="name"
            placeholder="Type your full name"
            aria-describedby={describedBy}
            aria-invalid={!!error}
            aria-required={required}
            className={s.signatureInput}
            {...register(id)}
          />
        )}
        <div className={s.signatureLine} />
        <p className={s.signatureDate}>Signed on {today}</p>
      </div>
      {error && (
        <span id={errorId} role="alert" className={s.error}>
          <AlertCircle size={14} aria-hidden="true" />
          {error.message as string}
        </span>
      )}
    </div>
  )
}
