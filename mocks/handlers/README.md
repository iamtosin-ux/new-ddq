# Mock handlers

Add one module per route under this directory – e.g. `contacts.ts`,
`orders.ts` – and export its `HttpHandler[]` from that module. Then
register it in `index.ts`:

```ts
import { contactsHandlers } from "./contacts"

export const handlers: HttpHandler[] = [
  ...contactsHandlers,
]
```

Turn the browser worker on with `npm run msw` (sets
`NEXT_PUBLIC_ENABLE_MSW=true`). The Vitest server always runs.
