/**
 * Format a KES amount for display.
 * e.g. 847000 → "KES 847,000"  or compact: "847K"
 */
export function formatKES(amount, compact = false) {
  if (compact) {
    if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M`
    if (amount >= 1_000)     return `${Math.round(amount / 1_000)}K`
    return String(amount)
  }
  return 'KES ' + new Intl.NumberFormat('en-KE').format(amount)
}

/**
 * Returns a colour class based on stock percentage level.
 */
export function stockColour(qty, max) {
  const pct = qty / max
  if (pct <= 0.1) return { bar: '#D85A30', text: 'text-danger-400' }
  if (pct <= 0.25) return { bar: '#BA7517', text: 'text-warn-400' }
  return { bar: '#1D9E75', text: 'text-brand-400' }
}

/**
 * Get today's readable date string.
 */
export function todayLabel() {
  return new Date().toLocaleDateString('en-KE', {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
  })
}
