import { startApp } from './app'
import { log } from './logger'
import { ossEdition } from './oss-edition'

void startApp(ossEdition).catch((error: unknown) => {
  log.error('Failed to start Capto', {
    error: error instanceof Error ? error.message : String(error)
  })
  process.exit(1)
})
