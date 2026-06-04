import type { Document, CreateDocumentArgs, UpdateDocumentArgs } from '@shared/types'
import { useAppStore } from '../../store/appStore'
import DocTree from './DocTree'
import '../../styles/sidebar.css'

interface Props {
  documents: Document[]
  activeDocId: string | null
  onCreate: (args: CreateDocumentArgs) => Promise<Document>
  onUpdate: (args: UpdateDocumentArgs) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export default function Sidebar({ documents, activeDocId, onCreate, onUpdate, onDelete }: Props) {
  const setActiveDocId = useAppStore(s => s.setActiveDocId)

  const rootDocs = documents
    .filter(d => d.parentId === null)
    .sort((a, b) => a.position - b.position)

  async function handleNewPage() {
    const doc = await onCreate({ parentId: null })
    setActiveDocId(doc.id)
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="sidebar-title">내 페이지</span>
      </div>

      <div className="sidebar-content">
        <DocTree
          docs={rootDocs}
          allDocs={documents}
          depth={0}
          onCreate={onCreate}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      </div>

      <div className="sidebar-footer">
        <button className="new-page-btn" onClick={handleNewPage}>
          + 새 페이지
        </button>
      </div>
    </aside>
  )
}
