/**
 * Main-process entry point for editions built on Capto ("edition API").
 * An edition's main entry calls `startApp(edition)` with its own share
 * backend. See docs/ARCHITECTURE.md → "Editions". Breaking changes here need
 * a CHANGELOG note.
 */
export { startApp } from './app'
export { getEdition, type CaptoEdition } from './edition'
export type { ShareBackend, ShareProgressEmitter } from './sharing/types'

// Building blocks a share backend needs.
export { getRecordingMetadata, updateRecordingMetadata } from './recordings'
export { extractPosterFrame } from './transcode'
export { loadSettings } from './settings'
export { log } from './logger'
export { showWindow } from './windows'
