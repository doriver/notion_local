import { create } from 'zustand'

interface AppState {
  activeDocId: string | null
  setActiveDocId: (id: string | null) => void
}

export const useAppStore = create<AppState>((set) => ({
  activeDocId: null,
  setActiveDocId: (id) => set({ activeDocId: id }),
}))
