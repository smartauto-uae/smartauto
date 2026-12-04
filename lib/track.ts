// Single place where the site talks to Google Tag Manager's dataLayer.
// Tag Manager listens for these event names and forwards them to GA4 and Google Ads:
//   book_click | whatsapp_click | call_click
// Keep one event per tap. Never call track() twice for the same user action.

declare global {
  interface Window {
    dataLayer: unknown[]
  }
}

export type TrackEvent = 'book_click' | 'whatsapp_click' | 'call_click'

export function track(event: TrackEvent, params: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return
  try {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ event, ...params })
  } catch {
    // Tracking must never break the page.
  }
}
