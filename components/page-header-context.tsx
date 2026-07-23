"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

type HeaderState = {
  title: ReactNode
  actions?: ReactNode
}

const defaultState: HeaderState = { title: null }

// Split into two contexts: pages only ever need the (referentially stable)
// setter, and the shared header only ever needs the current value. Bundling
// both into one context value would mean publishing a title re-subscribes
// the publishing page to header-value changes too — which recreates its
// JSX (new title/actions references), re-fires the effect below, and loops
// forever.
const HeaderValueContext = createContext<HeaderState>(defaultState)
const HeaderSetterContext = createContext<((header: HeaderState) => void) | null>(null)

export function PageHeaderProvider({ children }: { children: ReactNode }) {
  const [header, setHeader] = useState<HeaderState>(defaultState)
  return (
    <HeaderSetterContext.Provider value={setHeader}>
      <HeaderValueContext.Provider value={header}>{children}</HeaderValueContext.Provider>
    </HeaderSetterContext.Provider>
  )
}

export function usePageHeader(title: ReactNode, actions?: ReactNode) {
  const setHeader = useContext(HeaderSetterContext)
  if (!setHeader) throw new Error("usePageHeader must be used within PageHeaderProvider")
  useEffect(() => {
    // Publishes this page's title/actions up to the shared app header — can't
    // be derived at render time since it's a child-to-parent notification.
    setHeader({ title, actions })
    return () => setHeader(defaultState)
  }, [title, actions, setHeader])
}

export function usePageHeaderValue() {
  return useContext(HeaderValueContext)
}
