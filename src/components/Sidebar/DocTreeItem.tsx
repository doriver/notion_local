import { useState, useRef, useEffect } from 'react'
import type { Document, CreateDocumentArgs, UpdateDocumentArgs } from '@shared/types'
import { useAppStore } from '../../store/appStore'
import DocTree from './DocTree'

interface Props {
  doc: Document
  allDocs: Document[]
  depth: number
  onCreate: (args: CreateDocumentArgs) => Promise<Document>
  onUpdate: (args: UpdateDocumentArgs) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export default function DocTreeItem({ doc, allDocs, depth, onCreate, onUpdate, onDelete }: Props) {
  const { activeDocId, setActiveDocId } = useAppStore()
  const [isRenaming, setIsRenaming] = useState(false)
  const [renameValue, setRenameValue] = useState(doc.title)
  const [showActions, setShowActions] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const children = allDocs.filter(d => d.parentId === doc.id)
  const isActive = activeDocId === doc.id

  useEffect(() => {
    if (isRenaming) inputRef.current?.select()
  }, [isRenaming])

  function handleToggleExpand(e: React.MouseEvent) {
    e.stopPropagation()
    onUpdate({ id: doc.id, isExpanded: !doc.isExpanded })
  }

  function handleClick() {
    setActiveDocId(doc.id)
  }

  function handleRenameSubmit() {
    const trimmed = renameValue.trim()
    if (trimmed && trimmed !== doc.title) {
      onUpdate({ id: doc.id, title: trimmed })
    }
    setIsRenaming(false)
  }

  async function handleAddChild(e: React.MouseEvent) {
    e.stopPropagation()
    const child = await onCreate({ parentId: doc.id })
    await onUpdate({ id: doc.id, isExpanded: true })
    setActiveDocId(child.id)
  }

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation()
    if (confirm(`"${doc.title}" 문서를 삭제할까요?`)) {
      if (activeDocId === doc.id) setActiveDocId(null)
      await onDelete(doc.id)
    }
  }

  return (
    <div className="tree-item-wrapper">
      <div
        className={`tree-item ${isActive ? 'active' : ''}`}
        style={{ paddingLeft: `${8 + depth * 16}px` }}
        onClick={handleClick}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
        onDoubleClick={() => { setIsRenaming(true); setRenameValue(doc.title) }}
      >
        <button
          className="expand-btn"
          onClick={handleToggleExpand}
          style={{ opacity: children.length > 0 ? 1 : 0 }}
        >
          {doc.isExpanded ? '▾' : '▸'}
        </button>

        <span className="doc-icon">{doc.icon ?? '📄'}</span>

        {isRenaming ? (
          <input
            ref={inputRef}
            className="rename-input"
            value={renameValue}
            onChange={e => setRenameValue(e.target.value)}
            onBlur={handleRenameSubmit}
            onKeyDown={e => {
              if (e.key === 'Enter') handleRenameSubmit()
              if (e.key === 'Escape') setIsRenaming(false)
            }}
            onClick={e => e.stopPropagation()}
          />
        ) : (
          <span className="doc-title">{doc.title}</span>
        )}

        {showActions && !isRenaming && (
          <span className="doc-actions" onClick={e => e.stopPropagation()}>
            <button title="하위 페이지 추가" onClick={handleAddChild}>+</button>
            <button title="이름 변경" onClick={(e) => { e.stopPropagation(); setIsRenaming(true); setRenameValue(doc.title) }}>✎</button>
            <button title="삭제" onClick={handleDelete}>✕</button>
          </span>
        )}
      </div>

      {doc.isExpanded && children.length > 0 && (
        <DocTree
          docs={children}
          allDocs={allDocs}
          depth={depth + 1}
          onCreate={onCreate}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      )}
    </div>
  )
}
