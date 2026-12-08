/**
 * Renderer entry point for editions: `renderCapto(edition)`.
 * See docs/ARCHITECTURE.md → "Editions".
 */
import { createElement, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { EditionContext, type RendererEdition } from './edition'
import './styles/global.css'

export function renderCapto(edition: RendererEdition): void {
  const root = document.getElementById('root')
  if (!root) {
    throw new Error('Root element missing')
  }
  createRoot(root).render(
    createElement(StrictMode, null, createElement(EditionContext.Provider, { value: edition }, createElement(App)))
  )
}

export { useEdition } from './edition'
export type { RendererEdition, SettingsTab, SettingsTabProps, SharePanelProps } from './edition'
export { useSettings } from './hooks/useSettings'
export { useShare, type ShareState } from './hooks/useShare'
export { useShareStatus } from './hooks/useShareStatus'
