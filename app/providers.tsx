"use client"

import { useEffect, useState } from "react"
import { QueryClientProvider } from "@tanstack/react-query"
import { createQueryClient } from "@/lib/query-client"

const MSW_REQUESTED =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_ENABLE_MSW === "true"

/**
 * Client-side providers tree.
 *
 * - Owns a per-tab QueryClient (factory call inside useState so we don't
 *   re-create it across re-renders).
 * - Conditionally boots MSW before mounting children, mirroring the
 *   Vite template's "block render until worker.start() resolves" pattern.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => createQueryClient())
  const [mswReady, setMswReady] = useState(!MSW_REQUESTED)

  useEffect(() => {
    if (mswReady) return
    let cancelled = false
    void (async () => {
      const { worker } = await import("@/mocks/browser")
      await worker.start({ onUnhandledRequest: "bypass" })
      if (!cancelled) setMswReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [mswReady])

  if (!mswReady) return null

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
