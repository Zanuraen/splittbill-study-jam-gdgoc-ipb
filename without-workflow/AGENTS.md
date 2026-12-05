---
description: Aturan wajib bagi AI agent dalam membangun, memodularisasi, mendesain UI, memverifikasi, mencatat perubahan/kesalahan, dan melakukan auto-push untuk proyek Patungan (Split Bill).
---

# AGENTS.md — Aturan Pengembangan Proyek "Patungan" (`without-workflow`)

Dokumen ini adalah kontrak kerja wajib bagi setiap AI agent yang membangun atau memodifikasi kode di direktori `D:\progres\gdgoc-ipb\studyjam-starter\without-workflow`. Seluruh implementasi harus mengacu pada spesifikasi produk di `prd.md` (Web Split Bill **"Patungan"**, frontend-only, React 19 + TypeScript + Vite + Tailwind CSS v4).

---

## 1. Arsitektur & Modularisasi Kode (Wajib)

Bangun proyek dengan pemisahan tanggung jawab (*separation of concerns*) yang tegas. Dilarang menumpuk logika bisnis, state, dan markup dalam satu file besar (`App.tsx` hanya berperan sebagai *composition root*).

### Struktur Direktori yang Disarankan
```text
src/
├── types/          # Kontrak TypeScript (Bill, Participant, BillItem, FeeConfig, dll.)
├── core/           # Pure functions bisnis & matematika (bebas React/DOM, 100% testable)
│   ├── splitCalculator.ts   # Kalkulasi itemized/equal, proporsional fee, Largest Remainder
│   ├── currency.ts          # Format & parsing integer Rupiah
│   ├── whatsappFormatter.ts # Generator teks ringkasan WhatsApp
│   └── shareCodec.ts        # Encode/decode snapshot URL + validasi payload
├── hooks/          # Custom React hooks (state tagihan, localStorage, clipboard, URL snapshot)
├── data/           # Preset / contoh struk ("Muat Contoh Struk")
└── components/     # Komponen UI kecil, fokus, dikelompokkan per domain fitur
    ├── ui/         # Primitif UI reusable (Button, Input, Card, Badge, Toast/Feedback)
    ├── bill/       # Info tagihan, mode switcher, banner read-only, riwayat struk
    ├── participants/
    ├── items/
    ├── fees/
    └── summary/
```

### Prinsip Modularisasi
- **Single Responsibility:** Maksimal ~180–220 baris per komponen/modul. Jika lebih panjang atau punya lebih dari satu tanggung jawab, pecah menjadi sub-komponen atau helper terpisah.
- **Pure Core Logic:** Semua perhitungan uang dan pembulatan wajib berada di `src/core/` sebagai *pure functions* tanpa ketergantungan pada React, `window`, atau `localStorage`.
- **Anti-Duplikasi (DRY):** Ekstrak pola yang berulang (mis. input mata uang/persen, validasi angka, format Rupiah) menjadi helper atau komponen terpadu.
- **Zero `any`:** Gunakan tipe TypeScript yang ketat di seluruh boundary modul. Jangan pernah memakai `any`, `@ts-ignore`, atau `eslint-disable` untuk menyembunyikan error—perbaiki akar masalahnya.

---

## 2. Alur Git & Auto-Push per Fitur (Wajib)

Setiap selesai mengimplementasikan **satu fitur atau slice fungsional yang utuh**, agent wajib melakukan commit dan push otomatis setelah lulus verifikasi.

### Prosedur Wajib Sebelum Push
1. **Verifikasi Bersih:** Jalankan dan pastikan semua lulus tanpa error/warning setelah edit terakhir:
   - `npm run lint`
   - `npm run build` (`tsc -b && vite build`)
   - Unit test logika inti (`src/core/`)
2. **Update Catatan Terlebih Dahulu:** Pastikan `catatan.docx` sudah diperbarui sebelum commit (atau disertakan dalam commit fitur tersebut).
3. **Stage Selektif & Aman:** Proyek ini berada di dalam monorepo/parent repo. **Hanya stage file di dalam `without-workflow/`** (mis. `git add -- without-workflow/` atau path spesifik di proyek ini). Jangan pernah men-stage file di luar folder proyek ini (seperti `../with-workflow/`), file `.env`, atau file sementara.
4. **Conventional Commits:** Gunakan pesan commit yang jelas dan terstruktur:
   - `feat(calculator): implementasi largest remainder method untuk pembulatan IDR`
   - `feat(items): tambah form item dan penugasan peserta`
   - `fix(share): tangani parameter URL snapshot yang korup`
5. **Auto-Push:** Segera jalankan `git push origin <branch-aktif>` (saat ini `master`) setelah commit berhasil. Jika `git push` gagal (mis. konflik atau koneksi), catat error-nya di `catatan.docx` dan laporkan dengan jujur tanpa mengklaim push berhasil.

---

## 3. Pencatatan Perubahan & Kesalahan di `catatan.docx` (Wajib)

Setiap kali terjadi **perubahan kode/fitur** maupun **kesalahan/bug/error** (termasuk error TypeScript, ESLint, test gagal, bug logika pembulatan, kesalahan UI, atau kendala git/build), AI wajib mencatatnya ke file terpisah:

- **Path Wajib:** `D:\progres\gdgoc-ipb\studyjam-starter\without-workflow\catatan.docx`

### Aturan Penulisan `catatan.docx`
- **Format Valid:** File harus berupa dokumen Word `.docx` (OOXML) yang valid (dibuat/diperbarui menggunakan skrip `python-docx` atau library `docx` di Node.js). **Dilarang keras** menulis teks biasa/Markdown lalu hanya mengganti ekstensinya menjadi `.docx`.
- **Append-Only History:** Jangan menghapus atau menimpa catatan sebelumnya. Baca isi dokumen yang sudah ada lalu tambahkan entri baru secara kronologis.
- **Struktur Setiap Entri:**
  1. **Timestamp:** Tanggal & jam (`YYYY-MM-DD HH:mm`).
  2. **Kategori:** `Perubahan Fitur` | `Refaktor` | `Kesalahan & Perbaikan` | `Keputusan Teknis`.
  3. **Ringkasan & File Terdampak:** Penjelasan singkat apa yang diubah atau error apa yang muncul beserta path filenya.
  4. **Akar Masalah & Solusi:** *(Wajib diisi jika kategori adalah Kesalahan & Perbaikan)* — mengapa error terjadi dan bagaimana perbaikannya diverifikasi.
  5. **Status Verifikasi & Commit:** Hasil `lint`/`build`/`test` dan commit hash terkait.

---

## 4. Standar UI Anti-Slop (Intentional & Crafted UI)

UI harus terasa seperti produk asli yang dirancang dengan sadar, **bukan** template generik hasil AI ("AI slop").

### Hal yang Dilarang (Anti-Slop)
- **Dilarang** mempertahankan CSS template bawaan Vite (aksen ungu `#aa3bff`, layout tengah generik di `src/index.css`/`App.css`) — ganti total dengan design token proyek "Patungan".
- **Dilarang** menggunakan gradien ungu-biru/neon generik, efek glow berlebihan, kartu berbayang tebal tanpa hirarki, atau emoji bertaburan sebagai pengganti ikon fungsional.
- **Dilarang** layout sempit yang terasa sesak di mobile atau terlalu kosong/melar di desktop.

### Arah Desain & Ergonomi "Patungan"
- **Identitas Visual:** Terinspirasi estetika *modern Indonesian receipt & crisp fintech utility* — permukaan kertas hangat/bersih (`off-white` / `slate` netral), tipografi rapi dengan kontras tinggi (minimal WCAG AA), garis pemisah halus ala struk, dan satu warna aksen utama yang konsisten serta warna semantik yang tegas:
  - Status **Lunas** (hijau tenang), **Menalangi / Payer** (aksen utama), **Peringatan / Item Belum Di-assign** (amber/merah jelas).
- **Tipografi Angka:** Wajib menggunakan `font-variant-numeric: tabular-nums` untuk seluruh nominal Rupiah, kuantitas, persentase, dan subtotal agar kolom angka sejajar rapi dan mudah dipindai.
- **Mobile-First Nyaman di Meja Makan:**
  - Dirancang optimal untuk layar `360px–430px` (1 kolom terstruktur rapi) dan beradaptasi menjadi layout multi-kolom yang proporsional di desktop (`>= 1024px`, mis. form input di kiri, ringkasan struk sticky di kanan).
  - Target sentuh interaktif minimal `44x44px` (chip peserta, tombol qty, toggle mode, tombol *"Tandai Lunas"*).
- **States Lengkap & Umpan Balik Jelas:**
  - Tangani **Empty State** (belum ada item/riwayat), **Validation State** (peserta < 2, item belum di-assign ke siapa pun, diskon melebihi total kotor), **Read-Only Share Mode** (banner jelas + tombol *"Duplikasi ke Tagihan Saya"*), dan **Action Feedback** (status *"Tersalin!"* saat copy WhatsApp/link).
  - Gunakan ikon SVG konsisten dan aksesibel (`aria-label`, `focus-visible` ring yang jelas, navigasi keyboard penuh).

---

## 5. Kualitas Teknis, Matematika, & Cakupan Produk

### Integritas Matematika Rupiah (Zero-Tolerance)
- Semua perhitungan uang menggunakan **integer Rupiah** (tanpa desimal di tampilan: `Rp 25.000`).
- **Pembulatan Wajib:** Gunakan *Largest Remainder Method* pada `splitCalculator.ts` sehingga invarian berikut **selalu benar 100%** di semua skenario:
  $$\sum \text{FinalShare}_i \equiv \text{GrandTotal}$$
- **Distribusi Proporsional:** Pajak, service charge, biaya lain/ongkir, dan diskon dibagi proporsional berdasarkan subtotal item masing-masing peserta (atau dibagi rata pada mode *Equal Split*).
- **Pengujian Unit Wajib:** Sediakan unit test yang menguji kasus batas:
  - Pembagian tidak habis (mis. `Rp 100.000` dibagi `3` orang -> `33.334`, `33.333`, `33.333`).
  - Item di-share sebagian peserta (`2` dari `5` orang).
  - Kombinasi Pajak + Service Charge + Ongkir + Diskon (% dan Rp).
  - Tagihan `Rp 0`, item tanpa assignee, serta diskon yang dibatasi maksimal sebesar tagihan kotor.

### Ketahanan Data & Keamanan Frontend
- **Sanitasi Input:** Cegah `NaN`, `Infinity`, angka negatif, dan integer overflow pada semua input harga/qty/persen.
- **Resilient Persistence:** Pembacaan `localStorage` dan decoding share URL wajib dibungkus `try/catch` serta validasi struktur data (*graceful fallback* jika data rusak atau kuota penuh, tanpa crash layar putih).
- **Kepatuhan Scope PRD:** Tetap fokus pada ruang lingkup MVP di `prd.md`. Jangan menambahkan fitur *out-of-scope* (backend, login, OCR kamera, multi-currency, payment gateway) tanpa persetujuan eksplisit pengguna.

### Urutan Pengerjaan Bertahap (Incremental Slices)
Kerjakan proyek secara bertahap agar setiap commit/push selalu stabil dan teruji:
1. **Slice 1 — Fondasi & Core Math:** Design tokens (`index.css`), tipe data (`src/types/`), pure calculator & formatter (`src/core/`), dan unit tests.
2. **Slice 2 — Manajemen Tagihan & Peserta:** Info acara, info rekening payer, CRUD peserta (min. 2), pemilihan Payer, dan *"Muat Contoh Struk"*.
3. **Slice 3 — Mode Per Item & Bagi Rata:** Input item/qty/harga, multi-assign peserta + *"Pilih Semua"*, indikator item belum di-assign, serta toggle ke mode *Bagi Rata*.
4. **Slice 4 — Komponen Struk Tambahan:** Pajak, Service Charge, Biaya Lain/Ongkir, dan Diskon (% atau Rp) dengan pembaruan kalkulasi real-time.
5. **Slice 5 — Ringkasan, Export, Share Link, & Riwayat:** Rincian per orang, toggle *Lunas/Belum*, copy format WhatsApp, *Read-Only Snapshot URL*, dan manajemen riwayat `localStorage`.

### Kejujuran Pelaporan
- Jangan pernah mengklaim build, lint, test, atau `git push` berhasil sebelum benar-benar menjalankannya setelah perubahan terakhir dan membaca output aslinya.
