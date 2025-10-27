export interface RetryOptions {
  maxAttempts?: number
  initialDelay?: number
  maxDelay?: number
  backoffMultiplier?: number
  shouldRetry?: (error: Error) => boolean
  onRetry?: (error: Error, attempt: number) => void
}

const DEFAULT_OPTIONS: Required<Omit<RetryOptions, 'shouldRetry' | 'onRetry'>> = {
  maxAttempts: 3,
  initialDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
}

/**
 * Default function to determine if an error is retryable
 */
function defaultShouldRetry(error: Error): boolean {
  const message = error.message.toLowerCase()

  // Retry on network errors
  if (
    message.includes('network') ||
    message.includes('timeout') ||
    message.includes('econnreset') ||
    message.includes('fetch failed')
  ) {
    return true
  }

  // Retry on rate limit errors
  if (message.includes('rate limit') || message.includes('too many requests')) {
    return true
  }

  // Retry on temporary server errors
  if (
    message.includes('503') ||
    message.includes('502') ||
    message.includes('504')
  ) {
    return true
  }

  // Don't retry on authentication errors
  if (
    message.includes('unauthorized') ||
    message.includes('api key') ||
    message.includes('401')
  ) {
    return false
  }

  // Don't retry on bad request errors
  if (message.includes('400') || message.includes('bad request')) {
    return false
  }

  return false
}

/**
 * Delay execution for a specified number of milliseconds
 */
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Calculate the delay for the next retry attempt using exponential backoff
 */
function calculateDelay(
  attempt: number,
  initialDelay: number,
  maxDelay: number,
  backoffMultiplier: number
): number {
  const exponentialDelay = initialDelay * Math.pow(backoffMultiplier, attempt - 1)
  // Add jitter (randomness) to prevent thundering herd
  const jitter = Math.random() * 0.3 * exponentialDelay
  return Math.min(exponentialDelay + jitter, maxDelay)
}

/**
 * Retry a function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxAttempts = DEFAULT_OPTIONS.maxAttempts,
    initialDelay = DEFAULT_OPTIONS.initialDelay,
    maxDelay = DEFAULT_OPTIONS.maxDelay,
    backoffMultiplier = DEFAULT_OPTIONS.backoffMultiplier,
    shouldRetry = defaultShouldRetry,
    onRetry,
  } = options

  let lastError: Error | null = null

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))

      // Check if we should retry this error
      const isRetryable = shouldRetry(lastError)

      // If this is the last attempt or error is not retryable, throw
      if (attempt === maxAttempts || !isRetryable) {
        throw lastError
      }

      // Calculate delay for next attempt
      const delayMs = calculateDelay(
        attempt,
        initialDelay,
        maxDelay,
        backoffMultiplier
      )

      // Call onRetry callback if provided
      if (onRetry) {
        onRetry(lastError, attempt)
      }

      // Wait before retrying
      await delay(delayMs)
    }
  }

  // This should never be reached, but TypeScript needs it
  throw lastError || new Error('Retry failed for unknown reason')
}

/**
 * Create a retryable version of a function
 */
export function retryable<TArgs extends any[], TReturn>(
  fn: (...args: TArgs) => Promise<TReturn>,
  options: RetryOptions = {}
): (...args: TArgs) => Promise<TReturn> {
  return async (...args: TArgs) => {
    return retry(() => fn(...args), options)
  }
}
