import type { HttpHandler } from "msw"
import { ddqCasesHandlers } from "./ddq-cases"

/**
 * Global MSW handler registry.
 *
 * Add per-route handler modules here as you build features. Both the dev
 * worker (mocks/browser.ts) and Vitest (mocks/server.ts) consume this list.
 */
export const handlers: HttpHandler[] = [...ddqCasesHandlers]
