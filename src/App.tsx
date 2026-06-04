import Sidebar from './components/Sidebar/Sidebar'
import Editor from './components/Editor/Editor'
import { useAppStore } from './store/appStore'
import { useDocuments } from './hooks/useDocuments'
import './styles/app.css'

export default function App() {
  const activeDocId = useAppStore(s => s.activeDocId)
  const { documents, createDoc, updateDoc, deleteDoc, refresh } = useDocuments()

  return (
    <div className="app-layout">
      <Sidebar
        documents={documents}
        activeDocId={activeDocId}
        onCreate={createDoc}
        onUpdate={updateDoc}
        onDelete={deleteDoc}
      />
      <main className="editor-area">
        {activeDocId ? (
          <Editor
            key={activeDocId}
            docId={activeDocId}
            documents={documents}
            onUpdate={updateDoc}
            onTitleChange={refresh}
          />
        ) : (
          <div className="empty-state">
            <p>사이드바에서 문서를 선택하거나 새 페이지를 만드세요.</p>
          </div>
        )}
      </main>
    </div>
  )
}
