# 🕷️ Modern TypeScript Web Crawler (v2.0)

Crawler web tingkat lanjut berbasis **TypeScript** dan **Playwright** yang dirancang khusus untuk menangani website modern (SPA, SSR, dan PWA). Dilengkapi dengan deteksi otomatis teknologi website dan ekstraksi data SEO yang sangat kaya.

## 🚀 Fitur Utama

-   **Auto-Detection**: Mendeteksi secara cerdas apakah website bertipe **SPA** (React/Vue), **SSR** (Next.js/Nuxt), atau **PWA**.
-   **Rich Data Extraction**: Mengambil data SEO lengkap (Meta tags, OG, Twitter Card, JSON-LD), struktur heading (H1-H6), analisis link (Internal/External), hingga analisis gambar.
-   **Stealth Mode**: Konfigurasi browser khusus untuk meminimalkan deteksi bot oleh sistem keamanan website.
-   **REST API Ready**: Dilengkapi dengan server Express untuk menjalankan crawling via HTTP request.
-   **Clean Architecture**: Kode terstruktur rapi dan mudah dikembangkan lebih lanjut.
-   **Artifacts**: Otomatis menyimpan hasil render final ke dalam file `.html` dan mengambil screenshot `.png`.

---

## 🛠️ Persyaratan
- Node.js (v18 ke atas)
- npm

## 📦 Instalasi

1.  Clone repository dan masuk ke folder project.
2.  Install dependensi:
    ```bash
    npm install
    ```
3.  Install browser Playwright:
    ```bash
    npx playwright install chromium
    ```

---

## 💻 Cara Penggunaan

### 1. Mode CLI (Jalankan Langsung)
Untuk melakukan crawling pada target default (CMLabs, Sequence, GitHub):
```bash
npm run crawl
```

### 2. Mode API Server
Untuk menjalankan server API:
```bash
npm run dev
```
Server akan berjalan di `http://localhost:3000`.

### 📖 Dokumentasi API (Swagger)
Setelah server berjalan, kamu bisa mengakses dokumentasi interaktif (Swagger UI) di:
👉 **[http://localhost:3000/api-docs](http://localhost:3000/api-docs)**

---

## 🌐 Dokumentasi API

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/crawl` | Crawl daftar URL kustom (kirim lewat JSON body) |
| `GET` | `/crawl/preset` | Crawl target default secara instan |
| `GET` | `/results` | Melihat daftar file HTML hasil crawl |
| `GET` | `/results/summary` | Mengambil ringkasan data JSON terakhir |
| `GET` | `/results/:file` | Membuka file HTML hasil render langsung di browser |
| `GET` | `/health` | Cek status kesehatan server |

---

## 📁 Struktur Direktori

```text
node-crawler/
├── src/
│   ├── api/          # Layer Interface (Express App, Routes, Middlewares)
│   ├── core/         # Layer Logika Inti (Browser, Detector, Extractor)
│   ├── services/     # Layer Orchestrator (Crawler Logic)
│   ├── types/        # Definisi Type & Interface TypeScript
│   ├── utils/        # Fungsi Pembantu (Logger, File Helper)
│   └── config/       # Konfigurasi Target & Environment
├── output_results/   # Tempat penyimpanan hasil (.html, .png, .json)
├── index.ts          # Entry point CLI
├── server.ts         # Entry point API Server
└── tsconfig.json     # Konfigurasi TypeScript
```

---

## 📝 Lisensi
Project ini dibuat untuk tujuan pembelajaran dan pengembangan tools SEO yang lebih cerdas.
