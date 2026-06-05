import { ipcMain } from 'electron'
import { listDocuments, createDocument, updateDocument, deleteDocument } from '../db/documents'
import type { CreateDocumentArgs, UpdateDocumentArgs } from '../../shared/types'

export function registerDocumentHandlers() {
  ipcMain.handle('documents:list', () => {
    return listDocuments()
  })

  ipcMain.handle('documents:create', (_event, args: CreateDocumentArgs) => {
    return createDocument(args)
  })

  ipcMain.handle('documents:update', (_event, args: UpdateDocumentArgs) => {
    console.log('[documents:update]', JSON.stringify(args).slice(0, 120))
    updateDocument(args)
  })

  ipcMain.handle('documents:delete', (_event, { id }: { id: string }) => {
    deleteDocument(id)
  })
}
