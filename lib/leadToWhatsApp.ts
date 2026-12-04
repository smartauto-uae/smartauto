import { track } from '@/lib/track'

export const LEAD_WHATSAPP = '971547011800'

export function buildLeadMessage(fields: Record<string, string>, source: string): string {
  const lines = [`New enquiry from ${source}`]
  for (const [label, value] of Object.entries(fields)) {
    if (value && value.trim()) lines.push(`${label}: ${value.trim()}`)
  }
  return lines.join('\n')
}

// Form sends count as one Book (method: form). Tag Manager forwards book_click to GA4 and Google Ads.
// WhatsApp opens as soon as Tag Manager confirms (eventCallback), or after 800 ms at the latest,
// or immediately if tracking throws, so the customer is never stuck on the form.
export function submitLeadToWhatsApp({
  formName,
  service,
  branch,
  fields,
  source,
}: {
  formName: string
  service?: string
  branch?: string
  fields: Record<string, string>
  source: string
}): void {
  const message = buildLeadMessage(fields, source)
  const waUrl = `https://wa.me/${LEAD_WHATSAPP}?text=${encodeURIComponent(message)}`

  let done = false
  const go = () => {
    if (done) return
    done = true
    window.location.href = waUrl
  }

  try {
    track('book_click', {
      method: 'form',
      form_name: formName,
      service: service || '',
      branch: branch || '',
      lead_channel: 'whatsapp',
      eventCallback: go,
      eventTimeout: 800,
    })
  } catch {
    go()
    return
  }
  window.setTimeout(go, 800)
}
