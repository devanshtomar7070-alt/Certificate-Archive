# 🌿 Certificate Archive

> A living archive of certificates — wrapped in vines, served with style.

![Status](https://img.shields.io/badge/status-live-brightgreen) ![Static](https://img.shields.io/badge/type-static%20site-blue) ![Node](https://img.shields.io/badge/node-%3E%3D14-339933)

---

## ✨ What it is

Certificate Archive is a visual gallery of certificates. Each certificate shows its title, issuer, date, category, and status in a clean table. The table is framed by a colorful creeper border with leaves. A vertical creeper runs down the left edge of the page.

Click any row in the table to open the certificate PDF in a new tab.

## 📦 What is inside

```
├── public/
│   ├── index.html
│   ├── logo.svg
│   ├── manifest.webmanifest
│   └── assets/
│       ├── drops-vine.js      ← table + creeper border
│       ├── drops-vine.css     ← table & creeper styles
│       ├── page-vine.js       ← left vertical creeper
│       ├── Landing-*.js       ← main page bundle
│       └── ...
├── server.js                  ← static file server (port 3000)
├── vercel.json                ← Vercel output config
└── package.json
```

## 🚀 Run locally

```bash
npm start
```

Then open **http://localhost:3000**.

## 🗄️ Data source

Certificates load at runtime from Supabase. The table shows real rows from the database. Each row links to its PDF.

---

Made with 🌱 and code.
