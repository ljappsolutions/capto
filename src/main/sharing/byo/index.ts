import type { IpcMain } from 'electron'
import { ByoIpcChannels } from '@shared/ipc'
import { byoShareStatus, STORAGE_PROVIDERS } from '@shared/sharing'
import { BYO_STORAGE_BACKEND, type StorageProviderId } from '@shared/types'
import { loadSettings } from '../../settings'
import type { ShareBackend } from '../types'
import { allCredentialStatuses, clearCredentials, saveCredentials } from './credentials'
import {
  cancelShare,
  copyShareLink,
  deleteRemoteCopies,
  regenerateShareLink,
  shareRecording,
  testStorageConnection
} from './sharing'

function assertProvider(p: unknown): StorageProviderId {
  if (!STORAGE_PROVIDERS.includes(p as StorageProviderId)) throw new Error('Unknown provider')
  return p as StorageProviderId
}

/** Share links from the user's own S3 / S3-compatible / Azure / GCS storage. */
export function createByoStorageBackend(): ShareBackend {
  return {
    id: BYO_STORAGE_BACKEND,
    async status() {
      const sharing = loadSettings().sharing
      const configured = Boolean(
        sharing.provider &&
          allCredentialStatuses().find((s) => s.provider === sharing.provider)?.configured
      )
      return byoShareStatus(sharing, configured)
    },
    share: shareRecording,
    cancel: cancelShare,
    extend: regenerateShareLink,
    copyLink: copyShareLink,
    remove: deleteRemoteCopies,
    registerIpc(ipc: IpcMain) {
      ipc.handle(ByoIpcChannels.getCredentialStatuses, async () => allCredentialStatuses())
      ipc.handle(ByoIpcChannels.saveCredentials, async (_e, credentials: unknown) =>
        saveCredentials(credentials)
      )
      ipc.handle(ByoIpcChannels.clearCredentials, async (_e, provider: unknown) =>
        clearCredentials(assertProvider(provider))
      )
      ipc.handle(ByoIpcChannels.testStorage, async () => testStorageConnection())
    }
  }
}
