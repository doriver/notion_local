import { useCallback, useEffect, useRef, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Placeholder from '@tiptap/extension-placeholder'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import { common, createLowlight } from 'lowlight'
import { LocalImage } from './extensions/LocalImage'
import { createSlashCommand } from './extensions/SlashCommand'
import type { Document, UpdateDocumentArgs } from '@shared/types'
import '../../styles/editor.css'

const lowlight = createLowlight(common)

interface Props {
  docId: string
  documents: Document[]
  onUpdate: (args: UpdateDocumentArgs) => Promise<void>
  onTitleChange: () => void
}

export default function Editor({ docId, documents, onUpdate, onTitleChange }: Props) {
  const doc = documents.find(d => d.id === docId)
  const [title, setTitle] = useState(doc?.title ?? '')
  const [isDirty, setIsDirty] = useState(false)
  const [saved, setSaved] = useState(false)
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const titleRef = useRef(title)
  const editorRef = useRef<ReturnType<typeof useEditor>>(null)

  useEffect(() => {
    setTitle(doc?.title ?? '')
    titleRef.current = doc?.title ?? ''
    setIsDirty(false)
  }, [docId, doc?.title])

  const save = useCallback(async () => {
    if (!editorRef.current) return
    console.log('[save] called', new Error().stack)
    const currentTitle = titleRef.current
    await onUpdate({
      id: docId,
      title: currentTitle || 'Untitled',
      content: JSON.stringify(editorRef.current.getJSON()),
    })
    onTitleChange()
    setIsDirty(false)
    setSaved(true)
    if (savedTimer.current) clearTimeout(savedTimer.current)
    savedTimer.current = setTimeout(() => setSaved(false), 2000)
  }, [docId, onUpdate, onTitleChange])

  // Ctrl+S 저장
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        save()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [save])

  const insertImage = useCallback(async () => {
    const result = await window.api.invoke('image:import') as { fileName: string } | null
    if (!result) return
    editorRef.current?.chain().focus().setImage({ src: `app-image://${result.fileName}` }).run()
  }, [])

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      TaskList,
      TaskItem.configure({ nested: false }),
      CodeBlockLowlight.configure({ lowlight }),
      LocalImage,
      Placeholder.configure({ placeholder: '내용을 입력하거나 /를 눌러 블록을 추가하세요...' }),
      createSlashCommand(insertImage),
    ],
    content: (() => {
      try { return JSON.parse(doc?.content ?? '{}') } catch { return '' }
    })(),
    onUpdate: () => {
      setIsDirty(true)
    },
  })

  useEffect(() => {
    editorRef.current = editor
  }, [editor])

  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value
    setTitle(v)
    titleRef.current = v
    setIsDirty(true)
  }

  function handleTitleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault()
      editor?.commands.focus('start')
    }
  }

  if (!doc) return null

  return (
    <div className="editor-wrapper">
      <div className="editor-inner">
        <div className={`save-hint ${saved ? 'save-hint--saved' : isDirty ? 'save-hint--dirty' : ''}`}>
          {saved ? '저장됨' : isDirty ? 'Ctrl+S 로 저장' : ''}
        </div>
        <input
          className="doc-title-input"
          value={title === 'Untitled' ? '' : title}
          onChange={handleTitleChange}
          onKeyDown={handleTitleKeyDown}
          placeholder="제목 없음"
        />
        <EditorContent editor={editor} className="tiptap-editor" />
      </div>
    </div>
  )
}
