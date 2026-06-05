import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  invoke: (channel: string, args?: unknown): Promise<unknown> => {
    if (channel === 'documents:update' && (args as Record<string, unknown>)?.content !== undefined) {
      console.trace('[preload] documents:update with content')
    }
    return ipcRenderer.invoke(channel, args)
  },
})
