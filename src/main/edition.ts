import type { ShareBackend } from './sharing/types'

/**
 * What differs between builds of the app (the open-source Capto, or another
 * edition built on top of it). Passed once to `startApp`.
 */
export interface CaptoEdition {
  /** Shown in the menu bar, dialogs and "Quit …". */
  appName: string
  /** Default recordings folder name inside ~/Movies. */
  recordingsDirName: string
  /** Base URL that "open docs" links point to, e.g. https://example.com/docs. */
  docsBaseUrl: string
  shareBackend: ShareBackend
  /**
   * Default record shortcut for new installs, so two editions installed side
   * by side don't fight over the same one. Defaults to Cmd/Ctrl+Shift+R.
   */
  defaultGlobalShortcut?: string
  /** Runs after the app is ready and IPC is registered (deep links, sessions, …). */
  onReady?: () => void | Promise<void>
}

let current: CaptoEdition | null = null

export function setEdition(edition: CaptoEdition): void {
  current = edition
}

/** The edition, or null before `startApp` (e.g. in unit tests). */
export function currentEdition(): CaptoEdition | null {
  return current
}

export function getEdition(): CaptoEdition {
  if (!current) throw new Error('startApp(edition) must run before the edition is used.')
  return current
}
