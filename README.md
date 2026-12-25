# Certificate Archive

A static mirror of [certificatearchive.freebuff.app](https://certificatearchive.freebuff.app/). It shows a list of certificates in a table with a colorful creeper border.

## What is inside

- `public/` holds the static site files (HTML, CSS, JS, images).
- `server.js` is a small Node.js static server. It serves files from `public/` on port 3000.
- `vercel.json` sets the output directory to `public` for Vercel.
- `public/assets/drops-vine.js` renders the certificate table from Supabase.
- `public/assets/page-vine.js` renders the vertical creeper on the left edge.
- `public/assets/drops-vine.css` holds the table and creeper styles.

## Run locally

1. Install Node.js (version 14 or newer).
2. Run:

```
npm start
```

3. Open http://localhost:3000 in your browser.

## Deploy on Vercel

1. Import this repository in Vercel.
2. Vercel reads `vercel.json` and serves the `public/` folder.
3. No build step is needed.

## Data source

Certificates load from Supabase at runtime. The table shows real rows from the database. Click a row to open its PDF.
