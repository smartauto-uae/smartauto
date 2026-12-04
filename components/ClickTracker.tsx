'use client'

import { useEffect } from 'react'
import { track, type TrackEvent } from '@/lib/track'

// One global click listener for the whole site (mounted once in app/layout.tsx).
// Every WhatsApp-opening tap (Book, Quote, WhatsApp, or any other label) is
// one whatsapp_click. tel: taps are call_click. data-track="book" is only a
// marker; it never produces book_click.
// Keep one event per tap.

const WHATSAPP_HOST = /(^|\.)(wa\.me|wa\.link|whatsapp\.com)$/i

function isWhatsAppLink(a: HTMLAnchorElement | null): boolean {
  if (!a) return false
  const raw = (a.getAttribute('href') || '').trim().toLowerCase()
  if (raw.startsWith('whatsapp:')) return true
  return WHATSAPP_HOST.test(a.hostname)
}

function isTelLink(a: HTMLAnchorElement | null): boolean {
  if (!a) return false
  return (a.getAttribute('href') || '').trim().toLowerCase().startsWith('tel:')
}

function visibleLabel(el: Element | null): string {
  const text = (el?.textContent || '').replace(/\s+/g, ' ').trim()
  if (text) return text.slice(0, 100)
  if (!el) return ''
  const fallback = (el.getAttribute('aria-label') || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim()
  return fallback.slice(0, 100)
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
        const tag = (tagged?.getAttribute('data-track') || '').trim().toLowerCase()

        let event: TrackEvent | null = null
        if (tag === 'call' || isTelLink(link)) event = 'call_click'
        else if (tag === 'book' || tag === 'whatsapp' || isWhatsAppLink(link)) event = 'whatsapp_click'
        if (!event) return

        const labelEl = tagged || link
        const label = visibleLabel(labelEl)

        track(event, {
          method: 'button',
          button_label: label,
          link_url: link?.href || '',
          link_text: label,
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
