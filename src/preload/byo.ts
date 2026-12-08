import { ipcRenderer } from 'electron'
import { ByoIpcChannels, type ByoStorageAPI } from '../shared/ipc'

/** Bring-your-own-storage additions (credentials, connection test). */
export function createByoApi(): ByoStorageAPI {
  return {
    getCredentialStatuses: () => ipcRenderer.invoke(ByoIpcChannels.getCredentialStatuses),
    saveCredentials: (credentials) => ipcRenderer.invoke(ByoIpcChannels.saveCredentials, credentials),
    clearCredentials: (provider) => ipcRenderer.invoke(ByoIpcChannels.clearCredentials, provider),
    testStorage: () => ipcRenderer.invoke(ByoIpcChannels.testStorage)
  }
}
