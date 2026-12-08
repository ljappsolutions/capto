import type { IpcMain } from 'electron'
import type { ShareBackendStatus, ShareRecord, ShareRequest, UploadProgressEvent } from '@shared/types'

export type ShareProgressEmitter = (event: UploadProgressEvent) => void

/**
 * Everything "share a recording" means for one edition: the open-source
 * edition uploads to the user's own bucket (bring-your-own storage); another
 * edition can upload to a hosted service instead.
 *
 * The core app calls these from the generic sharing IPC channels
 * (`capto:share-recording`, `capto:regenerate-share-link`, …), already
 * validated, and never looks inside a backend.
 */
export interface ShareBackend {
  /** Written into each ShareRecord's `backend` field. */
  readonly id: string
  /** Whether sharing is set up, and the durations to offer for this recording. */
  status(recordingId?: string): Promise<ShareBackendStatus>
  /** Upload (with progress events), create a link, record it, copy it. */
  share(request: ShareRequest, emit: ShareProgressEmitter): Promise<ShareRecord>
  cancel(recordingId: string): void
  /** New expiry for the latest link. BYO: re-sign without re-uploading. */
  extend(recordingId: string, durationSec?: number): Promise<ShareRecord>
  /** Copy the latest link to the clipboard and return it. */
  copyLink(recordingId: string): Promise<string>
  /** Delete the uploaded copy; existing links stop working. */
  remove(recordingId: string): Promise<void>
  /** Extra IPC channels this backend needs (e.g. credentials for BYO storage). */
  registerIpc?(ipc: IpcMain): void
}
