import { setupWorker } from "msw/browser"
import { handlers } from "@/mocks/handlers"

/**
 * Browser-side MSW worker.
 *
 * Started conditionally from app/providers.tsx when
 * `NEXT_PUBLIC_ENABLE_MSW=true`; off by default so the dev server hits
 * your real backend unless you opt into mocking.
 */
export const worker = setupWorker(...handlers)
