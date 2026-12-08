import type { RendererEdition } from '../edition'
import { SharePanel } from './SharePanel'
import { SharingSettingsPanel } from './SharingSettingsPanel'

/** The open-source edition: share links from your own cloud storage. */
export const ossRendererEdition: RendererEdition = {
  appName: 'Capto',
  recordingsDirName: 'Capto',
  shareHint: 'Share it from your own cloud below.',
  settingsTabs: [{ id: 'sharing', label: 'Sharing', Component: SharingSettingsPanel }],
  SharePanel
}
