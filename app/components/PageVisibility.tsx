'use client'
import { createContext, useContext, useCallback } from 'react'
import { defaultPresentation, pageVisible, type Presentation } from '@/lib/sitePresentation'
const Context = createContext<Presentation>(defaultPresentation)
export const usePresentation = () => useContext(Context)
export function usePageVisible() {
  const { hidden_pages } = usePresentation()
  return useCallback((path: string) => pageVisible(path, hidden_pages), [hidden_pages])
}
export default function PageVisibility({ settings, children }: { settings: Presentation; children: React.ReactNode }) {
  return <Context.Provider value={settings}>{children}</Context.Provider>
}
