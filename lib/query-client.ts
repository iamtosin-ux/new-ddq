import {
  MutationCache,
  QueryCache,
  QueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/errors"

/**
 * Typed meta for queries and mutations.
 *
 * Consumers opt out of the default error toast with `meta: { silent: true }`.
 * They override the toast title with `meta: { errorTitle: "..." }`.
 */
declare module "@tanstack/react-query" {
  interface Register {
    queryMeta: {
      silent?: boolean
      errorTitle?: string
    }
    mutationMeta: {
      silent?: boolean
      errorTitle?: string
    }
  }
}

/**
 * Create the TanStack Query client with global error handlers.
 *
 * Exported as a factory so each Next.js client tree (and tests) get an
 * isolated client without sharing cache state across renders.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (query.meta?.silent) {
          return
        }
        const { description } = getErrorMessage(error)
        const title = query.meta?.errorTitle ?? "Something went wrong"
        toast.error(title, { description })
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.silent) {
          return
        }
        const { description } = getErrorMessage(error)
        const title = mutation.meta?.errorTitle ?? "Something went wrong"
        toast.error(title, { description })
      },
    }),
  })
}
