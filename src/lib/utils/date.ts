/**
 * Format a date as a relative time string (e.g., "2 hours ago")
 */
export function formatDistanceToNow(date: Date, options?: { addSuffix?: boolean }): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSeconds = Math.floor(diffMs / 1000)
  const diffMinutes = Math.floor(diffSeconds / 60)
  const diffHours = Math.floor(diffMinutes / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffWeeks = Math.floor(diffDays / 7)
  const diffMonths = Math.floor(diffDays / 30)
  const diffYears = Math.floor(diffDays / 365)

  let result: string

  if (diffSeconds < 60) {
    result = 'just now'
  } else if (diffMinutes < 60) {
    result = `${diffMinutes} ${diffMinutes === 1 ? 'minute' : 'minutes'}`
  } else if (diffHours < 24) {
    result = `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'}`
  } else if (diffDays < 7) {
    result = `${diffDays} ${diffDays === 1 ? 'day' : 'days'}`
  } else if (diffWeeks < 4) {
    result = `${diffWeeks} ${diffWeeks === 1 ? 'week' : 'weeks'}`
  } else if (diffMonths < 12) {
    result = `${diffMonths} ${diffMonths === 1 ? 'month' : 'months'}`
  } else {
    result = `${diffYears} ${diffYears === 1 ? 'year' : 'years'}`
  }

  return options?.addSuffix ? `${result} ago` : result
}

/**
 * Format a date as a human-readable string
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

/**
 * Format a date and time as a human-readable string
 */
export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}
