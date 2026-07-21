/**
 * Extract a user-facing error message from any thrown value.
 *
 * The runtime helper is deliberately minimal – extend it to map your
 * HTTP client's error shapes (AxiosError response bodies, fetch Response
 * status text, etc.) to nicer toast copy.
 */
export interface ErrorMessage {
  title: string
  description: string
}

const FALLBACK_DESCRIPTION = "An unexpected error occurred."
const FALLBACK_TITLE = "Something went wrong"

export function getErrorMessage(error: unknown): ErrorMessage {
  if (error instanceof Error) {
    return {
      title: FALLBACK_TITLE,
      description: error.message || FALLBACK_DESCRIPTION,
    }
  }

  if (typeof error === "string" && error.length > 0) {
    return { title: FALLBACK_TITLE, description: error }
  }

  return { title: FALLBACK_TITLE, description: FALLBACK_DESCRIPTION }
}
