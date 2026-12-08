import type { ByoStorageAPI } from '../../shared/ipc'

declare global {
  /** The open-source edition's bridge also has the bring-your-own-storage methods. */
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface CaptoBridge extends ByoStorageAPI {}
}

export {}
