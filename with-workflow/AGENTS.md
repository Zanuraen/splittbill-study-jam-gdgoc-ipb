# AGENTS.md

Panduan bagi AI coding agent untuk mengembangkan aplikasi **Split Bill** menggunakan **Vite** dan **Tailwind CSS**.

---

## 1. Deskripsi Proyek

Aplikasi **Split Bill** adalah aplikasi web untuk membagi tagihan bersama (seperti makan malam, perjalanan, atau pengeluaran grup) secara adil dan transparan.

Fitur utama yang didukung:
- Menambah dan mengelola daftar peserta (anggota grup).
- Mencatat item pengeluaran beserta harga, pembayar, dan peserta yang terlibat.
- Menghitung pembagian tagihan (rata/equal atau per item, termasuk pajak/biaya layanan/tip jika ada).
- Menampilkan ringkasan siapa berutang kepada siapa dengan jumlah yang paling minimal.

---

## 2. Teknologi dan Arsitektur

### Tech Stack
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Bahasa**: JavaScript (ES Modules) atau TypeScript (sesuai konfigurasi proyek)
- **State & Storage**: State lokal (mis. `localStorage` untuk persistensi data sederhana tanpa backend)

### Struktur Direktori yang Disarankan
```text
src/
├── components/      # Komponen UI reusable (daftar peserta, form item, ringkasan)
├── utils/           # Fungsi murni untuk kalkulasi split bill & format mata uang
├── state/           # Manajemen state / helper localStorage
├── styles/          # Entry CSS Tailwind (@tailwind base/components/utilities)
├── App.jsx / main.js
└── index.html
```

### Prinsip Arsitektur
- Pisahkan logika bisnis/perhitungan (di `utils/`) dari komponen tampilan (UI).
- Pastikan fungsi perhitungan bersifat *pure function* agar mudah diuji.
- Gunakan pembulatan yang konsisten untuk nominal mata uang (mis. Rupiah/IDR) agar total pembagian sesuai dengan total tagihan.

---

## 3. Pedoman Penulisan Kode

- **Modular & Ringkas**: Buat fungsi dan komponen kecil dengan satu tanggung jawab yang jelas.
- **Penamaan Jelas**: Gunakan nama variabel, fungsi, dan komponen yang deskriptif (mis. `calculateSplit`, `formatCurrency`, `addExpenseItem`).
- **Tailwind CSS**:
  - Utamakan utility classes bawaan Tailwind dibandingkan CSS custom.
  - Pastikan tampilan responsif (mobile-first) dan mudah dibaca (kontras cukup, spacing konsisten).
- **Validasi Input**:
  - Cegah input harga negatif, jumlah peserta kosong, atau nama item kosong.
  - Tangani pembagian dengan nol secara aman.
- **Kualitas Kode**:
  - Hindari duplikasi logika perhitungan.
  - Pertahankan komentar yang menjelaskan *mengapa* suatu logika ada (mis. aturan pembulatan), bukan *apa* yang dilakukan kode.

---

## 4. Perintah Pengujian

Gunakan perintah berikut sesuai konfigurasi `package.json` proyek:

- **Menjalankan server pengembangan**:
  ```bash
  npm run dev
  ```
- **Build produksi** (memastikan tidak ada error kompilasi/bundling):
  ```bash
  npm run build
  ```
- **Preview hasil build**:
  ```bash
  npm run preview
  ```
- **Menjalankan unit test** (jika Vitest/Jest sudah terpasang):
  ```bash
  npm test
  ```
- **Linting / Formatting** (jika ESLint/Prettier sudah terpasang):
  ```bash
  npm run lint
  ```

