<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes- APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:tracking-rules -->
## Click tracking (do not skip)

`components/ClickTracker.tsx` listens for every click and pushes ONE event to `window.dataLayer` (Tag Manager forwards it to GA4 and Google Ads):

- any `tel:` link -> `call_click` (automatic)
- any WhatsApp link (`wa.me`, `wa.link`, `whatsapp.com`) -> `whatsapp_click` (automatic)
- any **Book** button -> add `data-track="book"` (or `track="book"` on `GoldBtn` / `OutlineBtn`) -> `book_click`. A Book button that links to WhatsApp counts as Book only, not WhatsApp too.
- The rule is the button text: if it says Book or Quote, add `data-track="book"` (including "Book on WhatsApp" and "Book via WhatsApp"). If it says only WhatsApp or chat, leave it untagged (or `data-track="whatsapp"`) so it counts as WhatsApp.
- Do NOT tag links that only go to `/contact` or `/contact-us`. The form send counts instead (`submitLeadToWhatsApp` in `lib/leadToWhatsApp.ts` pushes `book_click` with `method: "form"`).
- Never call `track()` for something the listener already catches, or one tap will count twice.
<!-- END:tracking-rules -->
