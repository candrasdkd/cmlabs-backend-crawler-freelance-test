# 🕷️ Node Crawler — SPA / SSR / PWA

Web crawler berbasis **Playwright** yang mampu meng-crawl website modern (SPA, SSR, PWA) dan menyimpan hasil render HTML-nya ke file.

## ✨ Fitur

- ✅ Support **SPA** (React, Vue, Angular, dsb.)
- ✅ Support **SSR** (Next.js, Nuxt, Laravel Blade, dsb.)
- ✅ Support **PWA** (Progressive Web App)
- ✅ Auto-detect tipe website (SPA/SSR/PWA)
- ✅ Simpan hasil **full-rendered HTML** ke file
- ✅ Simpan **screenshot** per website
- ✅ **REST API** dengan Express (`server.js`)
- ✅ **CLI** runner (`index.js`)

## 📂 Struktur Project

```
node-crawler/
├── crawler.js          # Core crawler module (Playwright)
├── server.js           # Express REST API server
├── index.js            # CLI runner
├── output_results/     # Hasil crawl disimpan di sini
│   ├── cmlabs.html
│   ├── sequence.html
│   ├── react_docs.html
│   ├── *.png
│   └── crawl_summary.json
└── package.json
```

## 🚀 Cara Pakai

### Install Dependensi
```bash
npm install
npx playwright install chromium
```

### Mode 1 — CLI (Crawl 3 Default Target)
```bash
node index.js
# atau
npm run crawl
```

### Mode 2 — REST API Server
```bash
node server.js
# atau
npm start
```

## 🌐 API Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/health` | Health check |
| `POST` | `/crawl` | Crawl custom URL |
| `GET` | `/crawl/preset` | Crawl 3 target default |
| `GET` | `/results` | List semua file HTML |
| `GET` | `/results/:file` | Buka file HTML hasil crawl |

### Contoh: POST /crawl
```bash
curl -X POST http://localhost:3000/crawl \
  -H "Content-Type: application/json" \
  -d '{
    "targets": [
      { "name": "github", "url": "https://github.com" }
    ]
  }'
```

### Contoh Response
```json
{
  "message": "Crawling selesai",
  "totalTargets": 1,
  "success": 1,
  "failed": 0,
  "results": [...],
  "htmlFiles": [
    { "name": "github", "url": "/results/github.html" }
  ]
}
```

## 🎯 Website yang Sudah Di-Crawl

| Website | URL | Tipe |
|---------|-----|------|
| cmlabs | https://cmlabs.co | SSR |
| sequence | https://sequence.day | SSR |
| react.dev | https://react.dev | SPA |
