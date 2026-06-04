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
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setTitle(doc?.title ?? '')
  }, [docId, doc?.title])

  const insertImage = useCallback(async () => {
    const result = await window.api.invoke('image:import') as { fileName: string } | null
    if (!result) return
    editor?.chain().focus().setImage({ src: `app-image://${result.fileName}` }).run()
  }, [])  // eslint-disable-line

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
    onUpdate: ({ editor }) => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(() => {
        onUpdate({ id: docId, content: JSON.stringify(editor.getJSON()) })
      }, 500)
    },
  })

  // insertImage가 editor를 참조하므로 editor 생성 후 재할당 필요
  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [])

  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value
    setTitle(v)
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      await onUpdate({ id: docId, title: v || 'Untitled' })
      onTitleChange()
    }, 400)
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
