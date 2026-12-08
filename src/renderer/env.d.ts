/// <reference types="vite/client" />

import type { CoreRecorderAPI } from '../shared/ipc'

declare global {
  /**
   * `window.recorderAPI`: the core bridge. Editions add their own methods by
   * extending this interface (see oss/env.d.ts).
   */
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface CaptoBridge extends CoreRecorderAPI {}

  interface Window {
    recorderAPI: CaptoBridge
  }
}

export {}
