import type { HttpHandler } from "msw"

/**
 * Global MSW handler registry.
 *
 * Add per-route handler modules here as you build features:
 *
 *   import { contactsHandlers } from "./contacts"
 *   export const handlers: HttpHandler[] = [...contactsHandlers]
 *
 * Both the dev worker (mocks/browser.ts) and Vitest (mocks/server.ts)
 * consume this list.
 */
export const handlers: HttpHandler[] = []
