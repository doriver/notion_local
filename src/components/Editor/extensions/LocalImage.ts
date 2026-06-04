import Image from '@tiptap/extension-image'

export const LocalImage = Image.extend({
  name: 'localImage',

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: '' },
      title: { default: null },
      width: { default: null },
    }
  },

  renderHTML({ HTMLAttributes }) {
    return ['img', { ...HTMLAttributes, class: 'editor-image' }]
  },
})
