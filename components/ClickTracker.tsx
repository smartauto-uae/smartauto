'use client'

import { useEffect } from 'react'
import { track, type TrackEvent } from '@/lib/track'

// One global click listener for the whole site (mounted once in app/layout.tsx).
// Every tap lands in exactly ONE bucket:
//   1. inside [data-track="book|whatsapp|call"]  -> that bucket (so a Book button that
//      opens wa.me counts as Book only, never as WhatsApp too)
//   2. tel: link                                  -> call_click
//   3. WhatsApp link (wa.me, wa.link, whatsapp.com, whatsapp:) -> whatsapp_click
// Only new "Book" buttons need data-track="book". Plain WhatsApp and tel: links are caught automatically.

const BUCKETS: Record<string, TrackEvent> = {
  book: 'book_click',
  whatsapp: 'whatsapp_click',
  call: 'call_click',
}

const WHATSAPP_HOST = /(^|\.)(wa\.me|wa\.link|whatsapp\.com)$/i

function bucketFromLink(a: HTMLAnchorElement | null): TrackEvent | null {
  if (!a) return null
  const raw = (a.getAttribute('href') || '').trim().toLowerCase()
  if (raw.startsWith('tel:')) return 'call_click'
  if (raw.startsWith('whatsapp:')) return 'whatsapp_click'
  if (WHATSAPP_HOST.test(a.hostname)) return 'whatsapp_click'
  return null
}

export default function ClickTracker() {
  useEffect(() => {
    // Guards against the same click being counted twice (e.g. a duplicate listener after hot reload).
    const seen = new WeakSet<Event>()

    const onClick = (e: MouseEvent) => {
      if (seen.has(e)) return
      seen.add(e)
      try {
        const target = e.target as Element | null
        if (!target || typeof target.closest !== 'function') return

        const link = target.closest('a') as HTMLAnchorElement | null
        const tagged = target.closest('[data-track]')
        let event: TrackEvent | null = null

        if (tagged) event = BUCKETS[(tagged.getAttribute('data-track') || '').trim().toLowerCase()] || null
        if (!event) event = bucketFromLink(link)
        if (!event) return

        // Prefer the tagged element's own link text, fall back to the nearest link.
        const labelEl = tagged || link
        const link_text = (labelEl?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100)

        track(event, {
          method: 'button',
          link_url: link?.href || '',
          link_text,
          page_path: window.location.pathname,
          page_location: window.location.href,
        })
      } catch {
        // Never let tracking interfere with the tap.
      }
    }

    document.addEventListener('click', onClick, true) // capture phase
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  return null
}
