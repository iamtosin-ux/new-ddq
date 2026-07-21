"use client"

/**
 * Root-level error boundary. Replaces the whole document when an error
 * escapes the root layout, so it must render its own <html>/<body>.
 *
 * Also works around a Next 16 build failure prerendering the internal
 * /_global-error route (vercel/next.js#87719) — shipping our own
 * global-error.tsx satisfies the prerender.
 */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            gap: "1rem",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <h2>Something went wrong</h2>
          <button onClick={() => reset()}>Try again</button>
        </div>
      </body>
    </html>
  )
}
