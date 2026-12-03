# Dirty Suds Solar Cleaning — website

React + Vite. The hero logo is real 3D (React Three Fiber), rebuilt from the logo's own
shapes and colors: it assembles on load, floats, follows the mouse, and spins when tapped.

## Run it

```bash
npm install
npm run dev            # http://localhost:5173 — the booking API works locally too
npm run build          # dist/ — what Vercel serves
npm run build:preview  # dist-single/index.html — one self-contained file to send for review
```

## Deploy on Vercel

1. Push this folder to GitHub and import it in Vercel (or run `vercel` in the folder).
   Vercel detects Vite on its own, and deploys `api/book.js` as the booking endpoint.
2. Request emails (free quotes and bookings) go out through [Resend](https://resend.com) (free tier is plenty).
   In Vercel → Project → Settings → Environment Variables, add:
   - `RESEND_API_KEY` — from Resend
   - `BOOKING_TO_EMAIL` — `dirtysudssolarcleaning@outlook.com`
   - `BOOKING_FROM_EMAIL` — optional, a sender on a domain you verified in Resend
3. Resend's test sender (`onboarding@resend.dev`) only delivers to the email the Resend
   account was made with. So either sign up for Resend with Brandon's Outlook address, or
   verify the business domain once it has one and set `BOOKING_FROM_EMAIL`.

Until those are set, the form still works: it shows the customer their request and lets them
send it by Messenger, text, or email instead.

## Edit the content

| What | Where |
| --- | --- |
| Services, phone, email, towns, links, days off | `src/data/business.js` |
| Why-clean facts and their sources | `src/components/Why.jsx` |
| Reviews (real ones only, word for word) | `src/data/reviews.js` |
| Job photos | `src/data/photos.js` + `src/assets/work/` |
| Page copy | `src/components/*.jsx` |
| Colors and type | `src/styles.css` (tokens at the top) |
| The 3D logo | `src/components/three/` |

The 3D wordmark uses Lato converted to Three.js's font format. If you ever need other letters,
run `npm run fonts` (see `scripts/build-fonts.mjs`).

## Before launch

- Have Brandon OK everything on the page, and give Kam M. a heads-up that her Facebook posts
  and photos are quoted.
- Photos were cropped from phone screenshots of the Facebook page. Swap in the originals
  for sharper images (same filenames in `src/assets/work/`).
