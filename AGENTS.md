<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes- APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:tracking-rules -->
## Click tracking (do not skip)

`components/ClickTracker.tsx` listens for every click and pushes ONE event to `window.dataLayer` (Tag Manager forwards it to GA4 and Google Ads):

- any `tel:` link -> `call_click` (automatic)
- any WhatsApp-opening button, link or form (Book, Quote, WhatsApp, chat, or any other label) -> `whatsapp_click`. Existing `data-track="book"` / `track="book"` markers can stay; they still count as `whatsapp_click`, never `book_click`.
- Forms: do NOT tag links that only go to `/contact` or `/contact-us`. The form send counts instead (`submitLeadToWhatsApp` in `lib/leadToWhatsApp.ts` pushes `whatsapp_click` with `method: "form"`).
- Never call `track()` for something the listener already catches, or one tap will count twice.
- Never push `book_click`.
<!-- END:tracking-rules -->
