export interface Document {
  id: string
  parentId: string | null
  title: string
  icon: string | null
  content: string
  isExpanded: boolean
  position: number
  createdAt: number
  updatedAt: number
}

export interface CreateDocumentArgs {
  parentId: string | null
  title?: string
}

export interface UpdateDocumentArgs {
  id: string
  parentId?: string | null
  title?: string
  icon?: string | null
  content?: string
  isExpanded?: boolean
  position?: number
}
