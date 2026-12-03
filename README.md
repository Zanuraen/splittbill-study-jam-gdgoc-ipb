# Study Jam #4 GDGoC IPB: Software Engineering with AI

Repositori ini berisi materi praktik (hands-on) untuk sesi **Software Engineering with AI** pada acara **Study Jam #4 GDGoC IPB**.

Tujuan utama dari repositori ini adalah membandingkan proses pengembangan perangkat lunak menggunakan AI dalam dua kondisi berbeda: tanpa workflow terstruktur dan dengan workflow terstruktur.

## Struktur Repositori

```text
STUDY-JAM-GDGoC/
├── without-workflow/   # Ngoding dengan AI tanpa panduan atau workflow khusus
└── with-workflow/      # Ngoding dengan AI menggunakan panduan (AGENTS.md & docs/)
```

### 1. `without-workflow/`

Folder ini berisi starter project React + TypeScript + Vite standar tanpa file instruksi agent maupun dokumentasi arsitektur. Folder ini digunakan untuk melihat bagaimana perilaku dan hasil kode dari AI ketika hanya diberi prompt secara langsung tanpa konteks workflow.

### 2. `with-workflow/`

Folder ini berisi starter project React + TypeScript + Vite yang sudah disiapkan dengan:

- `AGENTS.md`: Berkas instruksi untuk mengarahkan perilaku AI coding agent selama sesi pengembangan.
- `docs/`: Direktori untuk menyimpan dokumentasi pendukung yang menjadi rujukan agent.

## Prasyarat

Pastikan perangkat Anda sudah terpasang:

- [Bun](https://bun.sh/) (direkomendasikan, karena kedua folder menggunakan `bun.lock`) atau Node.js + npm
- Git
- Code editor dengan dukungan AI coding agent

## Cara Menjalankan Project

Pilih salah satu folder sesuai tahap sesi yang sedang diikuti:

```bash
# Masuk ke folder yang diinginkan
cd without-workflow
# atau
cd with-workflow

# Install dependencies
bun install

# Jalankan development server
bun run dev
```

### Script yang Tersedia

Di dalam masing-masing folder (`without-workflow/` dan `with-workflow/`), tersedia beberapa script pada `package.json`:

- `bun run dev`: Menjalankan server development Vite.
- `bun run build`: Melakukan pengecekan TypeScript (`tsc -b`) dan build produksi (`vite build`).
- `bun run lint`: Menjalankan ESLint untuk memeriksa kualitas kode.
- `bun run preview`: Menjalankan preview hasil build produksi secara lokal.

## Alur Singkat Sesi Hands-On

1. **Sesi 1 (Tanpa Workflow)**: Kerjakan studi kasus di dalam folder `without-workflow/` dengan memberikan prompt langsung ke AI tanpa aturan tambahan.
2. **Sesi 2 (Dengan Workflow)**: Kerjakan studi kasus yang sama di dalam folder `with-workflow/` dengan memanfaatkan `AGENTS.md` dan `docs/` sebagai panduan kerja AI.
3. **Evaluasi**: Bandingkan konsistensi kode, kemudahan debugging, dan kesesuaian hasil dari kedua pendekatan tersebut.
