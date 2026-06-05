import { useState, useEffect, useCallback } from 'react'
import type { Document, CreateDocumentArgs, UpdateDocumentArgs } from '@shared/types'

declare global {
  interface Window {
    api: {
      invoke: (channel: string, args?: unknown) => Promise<unknown>
    }
  }
}

export function useDocuments() {
  const [documents, setDocuments] = useState<Document[]>([])

  const refresh = useCallback(async () => {
    const docs = await window.api.invoke('documents:list') as Document[]
    setDocuments(docs)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const createDoc = useCallback(async (args: CreateDocumentArgs): Promise<Document> => {
    const doc = await window.api.invoke('documents:create', args) as Document
    await refresh()
    return doc
  }, [refresh])

  const updateDoc = useCallback(async (args: UpdateDocumentArgs): Promise<void> => {
    if (args.content !== undefined) console.trace('[updateDoc] content 포함된 호출')
    await window.api.invoke('documents:update', args)
    setDocuments(prev =>
      prev.map(d => d.id === args.id ? { ...d, ...args } : d)
    )
  }, [])

  const deleteDoc = useCallback(async (id: string): Promise<void> => {
    await window.api.invoke('documents:delete', { id })
    await refresh()
  }, [refresh])

  return { documents, refresh, createDoc, updateDoc, deleteDoc }
}
