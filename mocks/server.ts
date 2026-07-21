import { setupServer } from "msw/node"
import { handlers } from "@/mocks/handlers"

/**
 * Node-side MSW server for Vitest.
 *
 * Wired into test/setup.ts (listen / resetHandlers / close) so every
 * test runs against the same handler registry as the dev worker.
 */
export const server = setupServer(...handlers)
