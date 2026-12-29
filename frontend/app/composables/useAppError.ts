import { navigateTo, useRoute, useState } from '#imports'
import { AppError, ERROR_MESSAGES, toAppError } from '~/core/errors/app-error'

interface Toast { id: number; tone: 'success' | 'error' | 'info' | 'warning'; message: string }

export function useToast() {
  const toasts = useState<Toast[]>('toasts', () => [])
  function push(message: string, tone: Toast['tone'] = 'info') {
    const id = Date.now() + Math.random()
    toasts.value = [...toasts.value, { id, tone, message }]
    setTimeout(() => { toasts.value = toasts.value.filter(t => t.id !== id) }, 5000)
  }
  return { toasts, push, dismiss: (id: number) => { toasts.value = toasts.value.filter(t => t.id !== id) } }
}

export function useAppError() {
  const toast = useToast()
  const describe = (e: unknown) => {
    const err = toAppError(e)
    return { code: err.code, message: err.message || ERROR_MESSAGES[err.code], fieldErrors: err.fieldErrors, correlationId: err.correlationId }
  }
  /** Shows the error and returns field errors for inline display. */
  function report(e: unknown): Record<string, string> {
    const d = describe(e)
    if (!(e instanceof AppError)) console.error('[cartref]', d.correlationId)
    toast.push(`${d.message} (ref. ${d.correlationId})`, 'error')
    if (d.code === 'UNAUTHENTICATED' && import.meta.client) navigateTo(`/inicio-sesion?returnTo=${encodeURIComponent(useRoute().fullPath)}`)
    return d.fieldErrors
  }
  return { describe, report }
}
