import { createContext, useContext, type ComponentType } from 'react'
import type { AppSettings, AppSettingsView, RecordingMetadata } from '@shared/types'

export interface SettingsTabProps {
  settings: AppSettingsView
  update: (partial: Partial<AppSettings>) => Promise<AppSettingsView>
}

/** A tab the edition adds to the Settings window, after "General". */
export interface SettingsTab {
  /** Also accepted as `?tab=<id>` when opening the Settings window. */
  id: string
  label: string
  Component: ComponentType<SettingsTabProps>
}

export interface SharePanelProps {
  meta: RecordingMetadata
  compact?: boolean
  /** May share as soon as it mounts, if the backend's auto-share setting is on. */
  autoStart?: boolean
  onChanged?: () => void
}

/** What differs between editions in the UI. Passed once to `renderCapto`. */
export interface RendererEdition {
  appName: string
  /** Default recordings folder name inside ~/Movies (shown in Settings). */
  recordingsDirName: string
  /** Sentence after "Saved locally on this Mac." on the Recording Complete screen. */
  shareHint: string
  settingsTabs: SettingsTab[]
  /** The share UI shown on the Complete and Recordings screens. */
  SharePanel: ComponentType<SharePanelProps>
}

export const EditionContext = createContext<RendererEdition | null>(null)

export function useEdition(): RendererEdition {
  const edition = useContext(EditionContext)
  if (!edition) throw new Error('useEdition() needs renderCapto(edition).')
  return edition
}
