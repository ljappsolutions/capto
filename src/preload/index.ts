import { contextBridge } from 'electron'
import type { RecorderAPI } from '../shared/ipc'
import { createByoApi } from './byo'
import { createCoreApi } from './core'

// Open-source edition: the core bridge plus bring-your-own-storage methods.
const api: RecorderAPI = { ...createCoreApi(), ...createByoApi() }

contextBridge.exposeInMainWorld('recorderAPI', api)
