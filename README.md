# Builtan Home website (Cheling's design)

Next.js site for Builtan Home Construction and Maintenance, Perth WA. It keeps Cheling's original design (BH logo, charcoal/gold/cream/terracotta, Georgia headings) with polish and new photos.

## Run locally

```bash
npm install
npm run dev
```

## Things to fill in

- `src/content/site.ts`: phone and email (hidden on the site until filled in).
- Photos in `public/images/` are free Unsplash photos (Unsplash licence). Swap in photos of Builtan's own jobs when available.

## Quote form

`/quote` posts to `/api/quote`, which emails the enquiry through Resend. Set `RESEND_API_KEY`, `QUOTE_TO_EMAIL` and optionally `QUOTE_FROM_EMAIL` (see `.env.example`) locally in `.env.local` and in Vercel's environment variables. Without them, local development accepts enquiries without sending; production returns an error.
