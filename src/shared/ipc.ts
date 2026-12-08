import type {
  CredentialStatus,
  ShareBackendStatus,
  ShareRecord,
  ShareRequest,
  StorageProviderId,
  StorageTestResult,
  UploadProgressEvent,
  AppSettings,
  AppSettingsView,
  AppendChunkPayload,
  CaptureSource,
  CreateRecordingPayload,
  ExportProgressEvent,
  FinalizeRecordingPayload,
  PermissionState,
  RecordingListItem,
  RecordingMetadata,
  RenameRecordingPayload,
  WindowKind
} from './types'

export const IpcChannels = {
  getCaptureSources: 'capto:get-capture-sources',
  setSelectedCaptureSource: 'capto:set-selected-capture-source',
  getPermissions: 'capto:get-permissions',
  requestMicrophoneAccess: 'capto:request-microphone-access',
  requestCameraAccess: 'capto:request-camera-access',
  openScreenRecordingSettings: 'capto:open-screen-recording-settings',
  openMicrophoneSettings: 'capto:open-microphone-settings',
  openCameraSettings: 'capto:open-camera-settings',
  getSettings: 'capto:get-settings',
  updateSettings: 'capto:update-settings',
  createRecordingFile: 'capto:create-recording-file',
  appendRecordingChunk: 'capto:append-recording-chunk',
  finalizeRecording: 'capto:finalize-recording',
  discardRecording: 'capto:discard-recording',
  revealRecording: 'capto:reveal-recording',
  deleteRecording: 'capto:delete-recording',
  renameRecording: 'capto:rename-recording',
  listRecordings: 'capto:list-recordings',
  getRecordingFileUrl: 'capto:get-recording-file-url',
  showWindow: 'capto:show-window',
  hideWindow: 'capto:hide-window',
  parkRecordingHost: 'capto:park-recording-host',
  unparkRecordingHost: 'capto:unpark-recording-host',
  quitApp: 'capto:quit-app',
  getAppPath: 'capto:get-app-path',
  notifyRecordingStopped: 'capto:notify-recording-stopped',
  getPartialRecoveries: 'capto:get-partial-recoveries',
  recorderCommand: 'capto:recorder-command',
  recorderEvent: 'capto:recorder-event',
  exportProgress: 'capto:export-progress',
  getShareStatus: 'capto:get-share-status',
  shareRecording: 'capto:share-recording',
  cancelShare: 'capto:cancel-share',
  regenerateShareLink: 'capto:regenerate-share-link',
  copyShareLink: 'capto:copy-share-link',
  deleteRemoteCopies: 'capto:delete-remote-copies',
  uploadProgress: 'capto:upload-progress',
  openDocs: 'capto:open-docs'
} as const

/** Channels of the bring-your-own-storage share backend (open-source edition only). */
export const ByoIpcChannels = {
  getCredentialStatuses: 'capto:get-credential-statuses',
  saveCredentials: 'capto:save-credentials',
  clearCredentials: 'capto:clear-credentials',
  testStorage: 'capto:test-storage'
} as const

export type RecorderCommand =
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'stop' }
  | { type: 'toggle-mic' }
  | { type: 'toggle-camera' }
  | { type: 'set-camera-overlay'; overlay: import('./types').CameraOverlay }
  | { type: 'set-camera-layout'; layout: import('./types').CameraLayout }
  | { type: 'move-camera-corner'; corner: import('./types').CameraPosition }
  | { type: 'set-camera-size'; size: number }

export type RecorderBridgeEvent =
  | {
      type: 'progress'
      state: import('./types').RecordingState
      elapsedMs: number
      /** null when there is no duration limit. */
      remainingMs: number | null
      microphoneEnabled: boolean
      cameraEnabled: boolean
      cameraOverlay?: import('./types').CameraOverlay
      cameraLayout?: import('./types').CameraLayout
    }
  | { type: 'state'; state: import('./types').RecordingState }
  | { type: 'error'; message: string }

export type { ExportProgressEvent }

export type IpcChannel =
  | (typeof IpcChannels)[keyof typeof IpcChannels]
  | (typeof ByoIpcChannels)[keyof typeof ByoIpcChannels]

/** The bridge every edition exposes as `window.recorderAPI`. */
export interface CoreRecorderAPI {
  getCaptureSources: () => Promise<CaptureSource[]>
  setSelectedCaptureSource: (
    sourceId: string | null,
    systemAudioEnabled?: boolean
  ) => Promise<void>
  getPermissions: () => Promise<PermissionState>
  requestMicrophoneAccess: () => Promise<boolean>
  requestCameraAccess: () => Promise<boolean>
  openScreenRecordingSettings: () => Promise<void>
  openMicrophoneSettings: () => Promise<void>
  openCameraSettings: () => Promise<void>
  getSettings: () => Promise<AppSettingsView>
  updateSettings: (partial: Partial<AppSettings>) => Promise<AppSettingsView>
  createRecordingFile: (payload: CreateRecordingPayload) => Promise<{ path: string }>
  appendRecordingChunk: (payload: AppendChunkPayload) => Promise<void>
  finalizeRecording: (payload: FinalizeRecordingPayload) => Promise<RecordingMetadata>
  discardRecording: (id: string) => Promise<void>
  revealRecording: (id: string) => Promise<void>
  deleteRecording: (id: string) => Promise<void>
  renameRecording: (payload: RenameRecordingPayload) => Promise<RecordingMetadata>
  listRecordings: () => Promise<RecordingListItem[]>
  getRecordingFileUrl: (id: string) => Promise<string>
  showWindow: (kind: WindowKind, query?: Record<string, string>) => Promise<void>
  hideWindow: (kind: WindowKind) => Promise<void>
  /**
   * Keep the picker/recording-host window alive but invisible.
   * Must not use hide() — that stops requestAnimationFrame / canvas capture.
   */
  parkRecordingHost: () => Promise<void>
  unparkRecordingHost: () => Promise<void>
  quitApp: () => Promise<void>
  getAppPath: () => Promise<string>
  notifyRecordingStopped: (recordingId: string) => Promise<void>
  getPartialRecoveries: () => Promise<RecordingListItem[]>
  sendRecorderCommand: (command: RecorderCommand) => Promise<void>
  onRecorderCommand: (listener: (command: RecorderCommand) => void) => () => void
  onRecorderEvent: (listener: (event: RecorderBridgeEvent) => void) => () => void
  publishRecorderEvent: (event: RecorderBridgeEvent) => Promise<void>
  onExportProgress: (listener: (event: ExportProgressEvent) => void) => () => void
  /** Is the edition's share backend set up, and which durations can be picked. */
  getShareStatus: (recordingId?: string) => Promise<ShareBackendStatus>
  shareRecording: (request: ShareRequest) => Promise<ShareRecord>
  cancelShare: (recordingId: string) => Promise<void>
  regenerateShareLink: (recordingId: string, expiresInSec?: number) => Promise<ShareRecord>
  copyShareLink: (recordingId: string) => Promise<string>
  deleteRemoteCopies: (recordingId: string) => Promise<void>
  onUploadProgress: (listener: (event: UploadProgressEvent) => void) => () => void
  /** Opens a page under the edition's docs in the default browser. */
  openDocs: (slug: string) => Promise<void>
}

/** Bring-your-own-storage additions to the bridge (open-source edition). */
export interface ByoStorageAPI {
  /** Only status + hint come back; secrets never return to the renderer. */
  getCredentialStatuses: () => Promise<CredentialStatus[]>
  saveCredentials: (credentials: unknown) => Promise<CredentialStatus>
  clearCredentials: (provider: StorageProviderId) => Promise<CredentialStatus>
  testStorage: () => Promise<StorageTestResult>
}

/** The open-source edition's full bridge. */
export type RecorderAPI = CoreRecorderAPI & ByoStorageAPI
