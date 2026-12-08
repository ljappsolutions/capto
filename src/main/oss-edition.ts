import { DEFAULT_VIEWER_BASE_URL } from '@shared/shareLink'
import type { CaptoEdition } from './edition'
import { createByoStorageBackend } from './sharing/byo'

/** The open-source edition: share links from your own cloud storage. */
export const ossEdition: CaptoEdition = {
  appName: 'Capto',
  recordingsDirName: 'Capto',
  docsBaseUrl: `${DEFAULT_VIEWER_BASE_URL}/docs`,
  shareBackend: createByoStorageBackend()
}
