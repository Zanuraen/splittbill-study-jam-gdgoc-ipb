# Product Requirements Document (PRD): Web Split Bill — "Patungan"

**Versi:** 1.0 (MVP Frontend-Only)  
**Tanggal:** 2026-12-05  
**Status:** Draft — Menunggu Persetujuan  
**Target Platform:** Web Application (Mobile-First Responsive, Frontend-Only)

---

## 1. Ringkasan Eksekutif & Tujuan Produk

### 1.1 Latar Belakang Masalah
Saat makan bersama atau nongkrong dalam kelompok, salah satu orang biasanya menalangi pembayaran struk terlebih dahulu (*payer*). Menghitung ulang siapa memesan apa—terutama ketika ada menu yang di-share, pajak restoran (PB1), *service charge*, ongkir, diskon promo, dan selisih pembulatan Rupiah—sering kali memakan waktu lama, rawan salah hitung di kalkulator HP, dan tidak transparan saat ditagih di grup WhatsApp.

### 1.2 Visi & Tujuan
Membangun aplikasi web **Split Bill sederhana, cepat, dan tanpa login** yang berjalan sepenuhnya di sisi frontend (*client-side*), sehingga pengguna bisa membagi satu struk tagihan dalam hitungan detik, menghasilkan rincian adil hingga ke rupiah terakhir, dan langsung membagikannya via WhatsApp atau *shareable link*.

### 1.3 Sasaran Keberhasilan (Success Criteria)
- **Zero Friction:** Pengguna dapat mulai membuat dan menghitung split bill tanpa registrasi atau koneksi backend.
- **Akurasi 100%:** Total tagihan semua peserta **selalu sama persis** dengan *Grand Total* struk (tidak ada selisih pembulatan yang hilang/lebih).
- **Siap Pakai di Meja Makan:** Nyaman digunakan di layar ponsel (mobile-first), dengan ringkasan teks siap tempel ke WhatsApp dalam 1 klik.

---

## 2. Target Pengguna & Persona

| Persona | Konteks Penggunaan | Kebutuhan Utama |
|---|---|---|
| **Pembayar Utama (*Payer*)** | Orang yang membayar struk makan/pesan antar di kasir atau aplikasi ojol | Input item & biaya tambahan cepat, tahu persis siapa harus transfer berapa, dan catat siapa yang sudah bayar |
| **Peserta (*Participant*)** | Teman yang ikut makan/patungan dan menerima tagihan di grup chat | Melihat rincian item miliknya, porsi pajak/diskon yang transparan, dan nomor rekening/e-wallet tujuan transfer |

---

## 3. Cakupan Produk (Scope)

### 3.1 In-Scope (MVP v1 — Frontend-Only)
1. **Manajemen Tagihan Tunggal (*Single-Bill Flow*):** Judul acara, tanggal, catatan opsional, dan info rekening/e-wallet pembayar.
2. **Manajemen Peserta:** Tambah/edit/hapus peserta (minimal 2 orang), pilih Pembayar Utama (*Payer*).
3. **Dua Mode Pembagian:**
   - **Per Item (*Itemized Split*):** Input item beserta jumlah/harga, lalu tentukan siapa saja yang ikut menanggung item tersebut (1 item bisa dibagi ke 1 atau banyak peserta).
   - **Bagi Rata (*Equal Split*):** Masukkan total nominal tagihan (atau subtotal) untuk langsung dibagi rata ke peserta terpilih.
4. **Komponen Tambahan Struk:** Dukungan Pajak (%), *Service Charge* (%), Biaya Lain/Ongkir (Rp), dan Diskon/Promo (% atau Rp) dengan distribusi **proporsional**.
5. **Ringkasan & Settlement:** Rincian per peserta ("Siapa bayar ke Payer berapa"), status lunas (*Mark as Paid*), salin teks format **WhatsApp**, dan **Shareable Snapshot Link** (data ter-encode di URL, tanpa server).
6. **Penyimpanan Lokal & Contoh Data:** Auto-save & riwayat tagihan di `localStorage`, plus tombol *"Muat Contoh Struk"* untuk demonstrasi/uji cepat.

### 3.2 Explicit Out-of-Scope (Tidak Dibangun di v1)
- Backend server, database cloud, dan autentikasi/akun pengguna.
- Scan/OCR foto struk menggunakan kamera atau AI.
- Pencatatan hutang multi-transaksi antar grup lintas waktu (ala Splitwise ledger).
- Kolaborasi edit *real-time* antar perangkat (share link bersifat *read-only snapshot*).
- Multi-currency / konversi kurs otomatis (fokus IDR Rupiah).
- Integrasi payment gateway atau cek mutasi bank otomatis.

---

## 4. Alur Pengguna Utama (User Flow)

```mermaid
flowchart LR
    A["Buka Web / Riwayat"] --> B["Buat Tagihan Baru\n(atau Muat Contoh)"]
    B --> C["Isi Info & Tambah Peserta\n+ Pilih Pembayar Utama"]
    C --> D{"Pilih Mode Split"}
    D -- "Per Item" --> E["Input Item & Harga\nCentang Pemesan Item"]
    D -- "Bagi Rata" --> F["Input Total Tagihan\nPilih Peserta"]
    E --> G["Atur Pajak, Service,\nOngkir & Diskon"]
    F --> G
    G --> H["Lihat Ringkasan\n& Rincian Per Orang"]
    H --> I["Copy Teks WhatsApp /\nShare Link / Tandai Lunas"]
```

---

## 5. Kebutuhan Fungsional (Functional Requirements)

### FR-1: Informasi Tagihan & Peserta
- **FR-1.1:** Pengguna dapat mengisi judul tagihan (wajib, default mis. *"Makan Bareng"*), tanggal (default hari ini), dan info pembayaran Payer opsional (teks bebas, mis. `BCA 1234567890 a.n. Budi`).
- **FR-1.2:** Pengguna dapat menambah peserta baru dengan nama (tidak boleh kosong/duplikat tidak disarankan atau diberi pembeda otomatis), mengubah nama, dan menghapus peserta.
- **FR-1.3:** Minimal harus ada **2 peserta** untuk menyelesaikan tagihan. Jika peserta dihapus saat sudah tertaut ke item, peserta tersebut otomatis dilepas dari item terkait (dengan validasi/peringatan jika item menjadi tidak bertuan).
- **FR-1.4:** Pengguna dapat memilih tepat satu **Pembayar Utama (*Payer*)** dari daftar peserta.

### FR-2: Input Item & Penugasan (*Itemized Mode*)
- **FR-2.1:** Pengguna dapat menambah item dengan: Nama Item (wajib), Harga Satuan atau Total Harga (bilangan bulat ≥ 0), dan Jumlah/Qty (default `1`, integer ≥ 1).
- **FR-2.2:** Setiap item dapat di-assign ke **1 atau lebih peserta**. Jika di-assign ke $k$ peserta ($k \ge 1$), harga item tersebut dibagi rata ke $k$ peserta tersebut.
- **FR-2.3:** Tersedia aksi cepat *"Pilih Semua"* pada item untuk menu bersama (mis. air mineral pitcher, camilan sharing).
- **FR-2.4:** Sistem memberi indikator visual yang jelas jika ada item yang **belum di-assign ke siapa pun** (agar tidak ada nominal yang terlewat dari perhitungan).

### FR-3: Mode Bagi Rata (*Equal Split Mode*)
- **FR-3.1:** Pengguna dapat beralih ke mode *Bagi Rata* kapan saja untuk skenario sederhana tanpa input item.
- **FR-3.2:** Pada mode ini, pengguna cukup memasukkan nominal dasar tagihan dan memilih peserta yang ikut menanggung, lalu komponen biaya tambahan tetap bisa ditambahkan.

### FR-4: Pajak, Service Charge, Biaya Lain, & Diskon
- **FR-4.1:** Pengguna dapat mengaktifkan/mengisi komponen opsional berikut:
  - **Pajak (PB1/PPN):** input dalam Persentase (`%`, mis. `10%`) atau Nominal (`Rp`).
  - **Service Charge:** input dalam Persentase (`%`) atau Nominal (`Rp`).
  - **Biaya Lain / Ongkir:** input dalam Nominal (`Rp`).
  - **Diskon / Promo:** input dalam Persentase (`%`) atau Nominal (`Rp`, dibatasi maksimal tidak melebihi total tagihan kotor).
- **FR-4.2:** **Aturan Distribusi Proporsional:** Seluruh biaya tambahan dan diskon didistribusikan ke setiap peserta secara proporsional berdasarkan rasio subtotal item masing-masing peserta terhadap total subtotal seluruh item:
  $$\text{Porsi Komponen}_i = \text{Komponen} \times \frac{\text{Subtotal}_i}{\sum \text{Subtotal}}$$
  *(Jika total subtotal = 0 pada mode bagi rata, dibagi rata kepada peserta aktif).*

### FR-5: Aturan Perhitungan & Pembulatan (IDR Integer Math)
- **FR-5.1:** Seluruh nilai mata uang ditampilkan dalam format **Rupiah (`Rp 25.000`)** tanpa desimal.
- **FR-5.2:** **Pembulatan Fair (*Largest Remainder Method*):**
  1. Hitung nilai eksak (rasional/floating point presisi tinggi) bagian masing-masing peserta.
  2. Ambil bagian bulat ke bawah (`Math.floor`) untuk setiap peserta.
  3. Hitung sisa selisih $\Delta = \text{GrandTotal} - \sum \lfloor \text{Share}_i \rfloor$.
  4. Distribusikan $+1$ rupiah secara berurutan kepada $\Delta$ peserta dengan nilai sisa pecahan (*remainder*) terbesar (tie-breaker deterministik: peserta non-payer lebih dulu, atau urutan indeks peserta).
  5. **Invarian Wajib:** $\sum \text{FinalShare}_i \equiv \text{GrandTotal}$ selalu terpenuhi tanpa pengecualian.

### FR-6: Ringkasan, Pelacakan Lunas, Share, & Riwayat Lokal
- **FR-6.1:** Tampilkan kartu ringkasan berisi:
  - Total Struk (*Grand Total*), rincian Subtotal, Pajak, Service, Biaya Lain, Diskon.
  - Daftar tagihan per peserta (klik untuk lihat rincian item apa saja + porsi pajak/diskon yang dikenakan).
  - Status khusus untuk *Payer* (mis. *"Sudah dibayar oleh Payer — menalangi Rp X dari teman-teman"*).
- **FR-6.2:** Pengguna dapat menekan tombol **Tandai Lunas (*Paid* / *Unpaid*)** pada masing-masing peserta non-payer untuk memantau progres pelunasan.
- **FR-6.3:** **Salin Ringkasan WhatsApp:** Menghasilkan teks terformat rapi (judul, rincian per orang, total yang harus ditransfer ke Payer, info rekening jika diisi) ke clipboard dengan feedback *"Tersalin!"*.
- **FR-6.4:** **Shareable Link (Snapshot URL):** Meng-encode state tagihan ke URL parameter/hash sehingga ketika link dibuka di browser/perangkat lain, aplikasi menampilkan mode **Read-Only View** dari tagihan tersebut (beserta tombol *"Duplikasi ke Tagihan Saya"* jika penerima ingin mengedit salinannya sendiri).
- **FR-6.5:** **Riwayat Tagihan (`localStorage`):** Menyimpan daftar tagihan yang dibuat secara otomatis di browser pengguna; mendukung buat baru, buka kembali, duplikasi, hapus, dan *"Muat Contoh Struk"*.

---

## 6. Kebutuhan Non-Fungsional (Non-Functional Requirements)

1. **Performa & Responsivitas:** Perhitungan ulang berjalan instan (< 16ms) saat pengguna mengetik atau mencentang item (*client-side reactive calculation*).
2. **Mobile-First Usability:** Target sentuh tombol minimal `44x44px`, layout satu kolom nyaman di layar 360px–430px, dan *multi-column* yang rapi di desktop.
3. **Aksesibilitas & Bahasa:** UI berbahasa Indonesia yang jelas, kontras warna memenuhi standar WCAG AA, dukungan navigasi keyboard pada input & modal/drawer.
4. **Keandalan Data Lokal:** Validasi input angka negatif/NaN, serta *graceful fallback* jika URL share rusak/tidak valid atau `localStorage` penuh/terhapus.
5. **Kualitas Kode & Pengujian:** Logika perhitungan (`splitCalculator`) dipisahkan dari komponen UI sebagai *pure functions* yang teruji oleh *unit test* untuk seluruh kasus batas (*edge cases*).

---

## 7. Model Data (Konseptual Frontend)

```typescript
export type SplitMode = 'itemized' | 'equal';
export type FeeInputType = 'percent' | 'amount';

export interface Participant {
  id: string;
  name: string;
  isPaid: boolean;
}

export interface BillItem {
  id: string;
  name: string;
  unitPrice: number;       // integer IDR >= 0
  quantity: number;        // integer >= 1
  assignedTo: string[];    // array of Participant.id
}

export interface FeeConfig {
  type: FeeInputType;
  value: number;           // percent (0..100+) or amount (IDR >= 0)
}

export interface Bill {
  id: string;
  title: string;
  date: string;            // ISO date string YYYY-MM-DD
  payerId: string;
  paymentNote: string;     // mis. "BCA 1234567890 a.n. Budi"
  mode: SplitMode;
  equalTotalAmount: number; // dipakai saat mode === 'equal'
  participants: Participant[];
  items: BillItem[];
  tax: FeeConfig;
  serviceCharge: FeeConfig;
  extraFee: number;        // ongkir / biaya lain (IDR)
  discount: FeeConfig;
  updatedAt: string;
}
```

---

## 8. Acceptance Criteria (Definisi Selesai MVP)

1. **Alur End-to-End Berjalan:** Pengguna dapat membuat tagihan baru, menambah ≥ 2 peserta, memilih Payer, mengisi item atau nominal bagi rata, mengatur pajak/diskon, dan melihat hasil per orang tanpa error.
2. **Invarian Matematika Teruji:** Unit test memverifikasi bahwa jumlah tagihan seluruh peserta selalu sama persis dengan `grandTotal` pada berbagai skenario (pembagian tidak habis seperti Rp 100.000 ÷ 3, item di-share 2 dari 5 orang, ada diskon + PB1 + service charge, maupun tagihan Rp 0).
3. **Export & Share Bekerja:** Tombol salin WhatsApp menghasilkan format yang terbaca rapi, dan membuka URL hasil *"Bagikan Link"* merender tagihan yang identik dalam mode *read-only*.
4. **Persistensi Lokal Berjalan:** Refresh browser tidak menghilangkan tagihan aktif maupun daftar riwayat di `localStorage`.
5. **Clean Build & Lint:** `npm run build` dan `npm run lint` lulus tanpa error maupun warning TypeScript.
