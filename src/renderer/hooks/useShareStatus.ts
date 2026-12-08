import { useEffect, useState } from 'react'
import type { ShareBackendStatus } from '@shared/types'

/**
 * The share backend's status for a recording (null while loading).
 * Re-checks when the window regains focus, e.g. after setup in Settings.
 */
export function useShareStatus(recordingId?: string): ShareBackendStatus | null {
  const [status, setStatus] = useState<ShareBackendStatus | null>(null)

  useEffect(() => {
    let cancelled = false
    const check = (): void => {
      window.recorderAPI
        .getShareStatus(recordingId)
        .then((next) => {
          if (!cancelled) setStatus(next)
        })
        .catch(() => undefined)
    }
    check()
    window.addEventListener('focus', check)
    return () => {
      cancelled = true
      window.removeEventListener('focus', check)
    }
  }, [recordingId])

  return status
}
