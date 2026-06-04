import { Extension } from '@tiptap/core'
import Suggestion from '@tiptap/suggestion'
import { ReactRenderer } from '@tiptap/react'
import type { Editor } from '@tiptap/react'
import tippy, { type Instance as TippyInstance } from 'tippy.js'
import 'tippy.js/dist/tippy.css'
import SlashMenu, { getSlashMenuItems, type SlashMenuRef, type SlashMenuItem } from '../SlashMenu'

interface SuggestionProps {
  editor: Editor
  range: { from: number; to: number }
  clientRect?: (() => DOMRect | null) | null
  query: string
  items: SlashMenuItem[]
  command: (item: SlashMenuItem) => void
}

export function createSlashCommand(onImageInsert: () => void) {
  return Extension.create({
    name: 'slashCommand',

    addOptions() {
      return {
        suggestion: {
          char: '/',
          command: ({ editor, range, props }: { editor: Editor; range: { from: number; to: number }; props: SlashMenuItem }) => {
            editor.chain().focus().deleteRange(range).run()
            props.command(editor)
          },
          items: ({ query, editor }: { query: string; editor: Editor }) => {
            const all = getSlashMenuItems(editor, onImageInsert)
            if (!query) return all
            return all.filter(item =>
              item.title.toLowerCase().includes(query.toLowerCase())
            )
          },
          render: () => {
            let component: ReactRenderer<SlashMenuRef>
            let popup: TippyInstance[]

            return {
              onStart(props: SuggestionProps) {
                component = new ReactRenderer(SlashMenu, {
                  props,
                  editor: props.editor,
                })

                if (!props.clientRect) return

                popup = tippy('body', {
                  getReferenceClientRect: props.clientRect as () => DOMRect,
                  appendTo: () => document.body,
                  content: component.element,
                  showOnCreate: true,
                  interactive: true,
                  trigger: 'manual',
                  placement: 'bottom-start',
                })
              },

              onUpdate(props: SuggestionProps) {
                component.updateProps(props)
                if (!props.clientRect) return
                popup[0].setProps({
                  getReferenceClientRect: props.clientRect as () => DOMRect,
                })
              },

              onKeyDown(props: { event: KeyboardEvent }) {
                if (props.event.key === 'Escape') {
                  popup[0].hide()
                  return true
                }
                return component.ref?.onKeyDown(props.event) ?? false
              },

              onExit() {
                popup[0].destroy()
                component.destroy()
              },
            }
          },
        },
      }
    },

    addProseMirrorPlugins() {
      return [Suggestion({ editor: this.editor, ...this.options.suggestion })]
    },
  })
}
