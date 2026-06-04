import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import type { Editor } from '@tiptap/react'
import '../../styles/slash-menu.css'

export interface SlashMenuItem {
  title: string
  description: string
  icon: string
  command: (editor: Editor) => void
}

export function getSlashMenuItems(editor: Editor, onImageInsert: () => void): SlashMenuItem[] {
  return [
    {
      title: '텍스트',
      description: '일반 텍스트',
      icon: '¶',
      command: (e) => e.chain().focus().setParagraph().run(),
    },
    {
      title: '제목 1',
      description: '큰 제목',
      icon: 'H1',
      command: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    {
      title: '제목 2',
      description: '중간 제목',
      icon: 'H2',
      command: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      title: '제목 3',
      description: '작은 제목',
      icon: 'H3',
      command: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      title: '불릿 리스트',
      description: '순서 없는 목록',
      icon: '•',
      command: (e) => e.chain().focus().toggleBulletList().run(),
    },
    {
      title: '번호 리스트',
      description: '순서 있는 목록',
      icon: '1.',
      command: (e) => e.chain().focus().toggleOrderedList().run(),
    },
    {
      title: '할 일',
      description: '체크박스 목록',
      icon: '☑',
      command: (e) => e.chain().focus().toggleTaskList().run(),
    },
    {
      title: '코드 블록',
      description: '코드를 입력하세요',
      icon: '</>',
      command: (e) => e.chain().focus().toggleCodeBlock().run(),
    },
    {
      title: '구분선',
      description: '수평 구분선',
      icon: '—',
      command: (e) => e.chain().focus().setHorizontalRule().run(),
    },
    {
      title: '이미지',
      description: '로컬 이미지 삽입',
      icon: '🖼',
      command: () => onImageInsert(),
    },
  ]
}

export interface SlashMenuRef {
  onKeyDown: (event: KeyboardEvent) => boolean
}

interface Props {
  items: SlashMenuItem[]
  command: (item: SlashMenuItem) => void
}

const SlashMenu = forwardRef<SlashMenuRef, Props>(({ items, command }, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => setSelectedIndex(0), [items])

  useImperativeHandle(ref, () => ({
    onKeyDown({ key }: KeyboardEvent) {
      if (key === 'ArrowUp') {
        setSelectedIndex(i => (i - 1 + items.length) % items.length)
        return true
      }
      if (key === 'ArrowDown') {
        setSelectedIndex(i => (i + 1) % items.length)
        return true
      }
      if (key === 'Enter') {
        const item = items[selectedIndex]
        if (item) { command(item); return true }
      }
      return false
    },
  }))

  return (
    <div className="slash-menu">
      {items.length === 0 ? (
        <div className="slash-menu-empty">결과 없음</div>
      ) : (
        items.map((item, i) => (
          <button
            key={item.title}
            className={`slash-menu-item ${i === selectedIndex ? 'selected' : ''}`}
            onClick={() => command(item)}
            onMouseEnter={() => setSelectedIndex(i)}
          >
            <span className="slash-item-icon">{item.icon}</span>
            <span className="slash-item-text">
              <span className="slash-item-title">{item.title}</span>
              <span className="slash-item-desc">{item.description}</span>
            </span>
          </button>
        ))
      )}
    </div>
  )
})

SlashMenu.displayName = 'SlashMenu'
export default SlashMenu
