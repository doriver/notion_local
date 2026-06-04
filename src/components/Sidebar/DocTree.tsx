import type { Document, CreateDocumentArgs, UpdateDocumentArgs } from '@shared/types'
import DocTreeItem from './DocTreeItem'

interface Props {
  docs: Document[]
  allDocs: Document[]
  depth: number
  onCreate: (args: CreateDocumentArgs) => Promise<Document>
  onUpdate: (args: UpdateDocumentArgs) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export default function DocTree({ docs, allDocs, depth, onCreate, onUpdate, onDelete }: Props) {
  return (
    <div className="doc-tree">
      {docs.map(doc => (
        <DocTreeItem
          key={doc.id}
          doc={doc}
          allDocs={allDocs}
          depth={depth}
          onCreate={onCreate}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
