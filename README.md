# Sistem Tracking Project Management & Evaluasi Kurva S

Aplikasi web manajemen pelacakan proyek (*Project Tracking Management*) yang mengelola perjalanan proyek secara menyeluruh mulai dari penetapan **PM (Penanggung Jawab)** dan **PIC (Personal In Charge)**, pengurusan **Persiapan Project** (Surat Penugasan, Surat Jalan, Surat Material), **Procurement Barang & Jasa**, pencatatan **Time Logs / Timeline Pengerjaan** beserta **Progress (menuju 100% Completion)**, **Pengeluaran Biaya (Cash Flow)**, **Upload Foto Dokumentasi**, **Penyerahan BAST ke Bagian Admin untuk Invoice/Penagihan**, hingga **Visualisasi Grafik Kurva S** yang menentukan apakah proyek telah **Completed (100%)** serta **Untung atau Rugi**.

---

## Daftar Isi
1. [Struktur Peran & Tanggung Jawab (PM, PIC, Admin)](#1-struktur-peran--tanggung-jawab-pm-pic-admin)
2. [Alur Kerja Sistem (6 Tahapan End-to-End Flow)](#2-alur-kerja-sistem-6-tahapan-end-to-end-flow)
3. [Detail Spesifik Setiap Tahapan Aplikasi](#3-detail-spesifik-setiap-tahapan-aplikasi)
4. [Rumus & Logika Perhitungan Kurva S serta Untung / Rugi](#4-rumus--logika-perhitungan-kurva-s-serta-untung--rugi)
5. [Sistem Database Arsip Proyek Tanpa MySQL (Embedded Local DB)](#5-sistem-database-arsip-proyek-tanpa-mysql-embedded-local-db)
6. [Fitur Save Excel (.xls) & Save PDF Resmi](#6-fitur-save-excel-xls--save-pdf-resmi)
7. [Struktur Folder & Penjelasan File Source Code](#7-struktur-folder--penjelasan-file-source-code)
8. [Cara Menjalankan Aplikasi](#8-cara-menjalankan-aplikasi)

---

## 1. Struktur Peran & Tanggung Jawab (PM, PIC, Admin)

| Kode Peran | Definisi Resmi di Sistem | Tanggung Jawab Utama dalam Alur Proyek |
| :--- | :--- | :--- |
| **PM** | **Penanggung Jawab** (*Project Manager*) | Bertanggung jawab penuh atas keberhasilan proyek, menyetujui penugasan, memantau pencapaian Kurva S (100% Completion), mengawasi margin keuntungan/kerugian proyek, dan menandatangani pengesahan laporan akhir. |
| **PIC** | **Personal In Charge** (*Pelaksana Proyek*) | Mengurus dokumen **Persiapan Project** (*Surat Penugasan, Surat Jalan, Surat Material, SIK, dll.*) dan daftar **Procurement (Barang & Jasa)**, meneruskan berkas/surat ke **Bagian Admin**, menginput progress pengerjaan & foto dokumentasi pada **Time Logs**, serta menyerahkan **BAST** ke Bagian Admin. |
| **Bagian Admin** | **Administrasi & Keuangan (Finance/Billing)** | Menerima dan memverifikasi surat-surat dari tahap **Persiapan Project** serta dokumen/PO **Procurement** yang diteruskan oleh PIC. Setelah pekerjaan mencapai 100% dan **BAST** terbit, Bagian Admin memproses **Invoice, Faktur Pajak, Kwitansi**, dan melacak status pembayaran klien hingga **Lunas (Paid)**. |

---

## 2. Alur Kerja Sistem (6 Tahapan End-to-End Flow)

```mermaid
flowchart TD
    T1["<b>TAHAP 1: Identitas & Nilai Project</b><br/>• Input Nama & Kode Project<br/>• Input PM (Penanggung Jawab)<br/>• Input PIC (Personal In Charge)<br/>• Input Bagian Admin & Nilai Project (Rp)"]
    
    T2["<b>TAHAP 2: Persiapan Project (Sebelum Procurement)</b><br/>• Surat Penugasan, Surat Jalan, Surat Material, SIK, dll.<br/>• Diurus oleh PIC (Personal In Charge)<br/>• Diteruskan & Diverifikasi oleh Bagian Admin"]
    
    T3["<b>TAHAP 3: Procurement Barang & Jasa</b><br/>• Input List Row Barang & Jasa dari Nilai Project<br/>• Qty, Satuan, Harga Satuan (Rp) & Total Harga (Rp)<br/>• Diurus oleh PIC & Diteruskan ke Bagian Admin"]
    
    T4["<b>TAHAP 4: Time Logs / Timeline, Progress (100%) & Cash Flow</b><br/>• Timeline Mingguan/Tahapan & Rentang Tanggal<br/>• Input Rencana (%) & Progress Berjalan (%) s/d 100% Completion<br/>• Input Cost / Biaya (Cash Flow) Keluar (Rp) tiap Time Log<br/>• Upload Daftar Gambar / Foto Dokumentasi tiap Tahapan"]
    
    T5["<b>TAHAP 5: Penyerahan BAST ➔ Bagian Admin (Invoice & Penagihan)</b><br/>• Input Nomor & Tanggal BAST (100% Selesai)<br/>• Kirim Berkas BAST ke Bagian Admin<br/>• Penerbitan Nomor Invoice, Faktur Pajak, Kwitansi & Status Bayar"]
    
    T6["<b>TAHAP 6: Kurva S & Kesimpulan Akhir</b><br/>• Grafik Kurva S (Rencana % vs Progress 100% vs Cost Keluar % / Rp)<br/>• Status Penyelesaian: COMPLETED (100%) atau IN PROGRESS<br/>• Vonis Finansial: UNTUNG (Profit) atau RUGI (Overbudget)"]

    T1 --> T2 --> T3 --> T4 --> T5 --> T6
```

---

## 3. Detail Spesifik Setiap Tahapan Aplikasi

### Tahap 1: Informasi Project, PM, PIC, Admin & Nilai Project
- **Nama Project & Kode Kontrak**: Mencatat judul proyek yang dikerjakan beserta nomor referensi kontrak/PO.
- **PM = Penanggung Jawab**: Input nama pejabat PM beserta jabatannya.
- **PIC = Personal In Charge**: Input nama PIC pelaksana yang bertanggung jawab atas Persiapan Project dan Procurement.
- **Bagian Admin Penerima**: Input nama staf Admin/Finance yang menerima penerusan surat dan memproses penagihan.
- **Nilai Project (Rupiah)**: Input nilai kontrak proyek dalam satuan Rupiah (`Rp`). Sistem menampilkan panel komparasi otomatis antara **Nilai Kontrak Project**, **Total Nilai Procurement (Barang + Jasa)**, dan **Selisih Sisa Nilai Project**.

### Tahap 2: Persiapan Project (Sebelum Tahapan Procurement)
- Menyediakan form dan tabel dokumen persiapan yang mencakup:
  - **Jenis Surat Persiapan**: `Surat Penugasan`, `Surat Jalan`, `Surat Material`, `Surat Izin Kerja (SIK)`, `Berita Acara Survey`, dan `Dokumen Lainnya`.
  - **Nomor Surat, Perihal/Uraian Dokumen, dan Tanggal Surat**.
  - **Diurus Oleh (PIC)** dan **Status Diteruskan ke Bagian Admin** (`Belum Diteruskan`, `Sudah Diteruskan ke Admin`, `Diterima & Diverifikasi Admin`).
  - Dilengkapi tombol cepat **"Teruskan Semua Surat ke Bagian Admin"**.

### Tahap 3: Procurement Barang & Jasa (Dari Nilai Project)
- Menyediakan form input baris baru (`row`) dan tabel daftar pengadaan kategori **`Barang`** dan **`Jasa`** (Nama Item, Kategori, Qty, Satuan, Harga Satuan, Total Harga, PIC Pengurus, dan Status ke Admin).
- Rekapitulasi otomatis **Total Harga Procurement (Barang + Jasa)** beserta persentasenya terhadap **Nilai Project**.

### Tahap 4: Time Logs / Timeline Pengerjaan, Progress (%), Cash Flow Keluar & Dokumentasi Gambar
- **Bar Indikator Completion 100%**: Menampilkan progress bar visual dari `0%` hingga `100% (PROJECT COMPLETED)`.
- **Tabel Interaktif Time Logs**: Periode, Tanggal Timeline, Aktivitas Pengerjaan, Rencana (%), Progress Berjalan (%), Kumulatif (%), Cost / Cash Flow Keluar (Rp), Kumulatif Cost (Rp), dan **Daftar Gambar / Dokumentasi Progress** (mendukung multi-upload dengan kompresi otomatis & Lightbox Preview).
- **Tombol Otomasi**: `Bagi Cash Flow dari Total Procurement` dan `Genapkan Progress Completion 100%`.

### Tahap 5: Setelah BAST (100%) ➔ Kirim ke Bagian Admin untuk Invoice & Penagihan
- **Berita Acara Serah Terima (BAST)**: Nomor BAST, Tanggal BAST, Pejabat Klien Penandatangan, Status Penyerahan ke Admin, dan tombol 1-klik **"Kirim Berkas BAST ke Bagian Admin Sekarang"**.
- **Proses Invoice & Penagihan Admin**: Nomor Invoice, Nomor Faktur Pajak / Kwitansi, Nominal Tagihan (Rp), Daftar Berkas Lampiran Penagihan, serta Status Pembayaran (`Draft / Persiapan BAST` $\rightarrow$ `Menunggu Verifikasi Admin` $\rightarrow$ `Invoice Terkirim ke Klien` $\rightarrow$ `Lunas 100% (Paid)`).

### Tahap 6: Grafik Kurva S & Kesimpulan Akhir (Complete 100% & Untung / Rugi)
- **Kartu Status Penyelesaian**: Menampilkan `100% COMPLETED` atau `IN PROGRESS (X%)`.
- **Kartu Kesimpulan Finansial**: Menampilkan `PROJECT UNTUNG (PROFIT)`, `PROJECT RUGI (OVERBUDGET)`, atau `PROJECT IMPAS (BREAK-EVEN)`.
- **Grafik Kurva S Interaktif**: Tersedia 2 mode (**Kurva S Progress & Biaya (%)** dan **Kurva S Nilai Rupiah (Rp)**), tabel matriks perjalanan Kurva S, serta blok pengesahan tanda tangan **PM**, **PIC**, dan **Bagian Admin**.

---

## 4. Rumus & Logika Perhitungan Kurva S serta Untung / Rugi

1. **Total Nilai Procurement**:
   $$\text{Total Procurement} = \sum (\text{Qty}_{\text{Barang}} \times \text{Harga}_{\text{Barang}}) + \sum (\text{Qty}_{\text{Jasa}} \times \text{Harga}_{\text{Jasa}})$$
2. **Kumulatif Progress pada Time Log ke-$t$**:
   $$\text{PlannedCum}_t = \min\left(100, \sum_{i=1}^{t} \text{PlannedProgress}_i\right), \quad \text{ActualCum}_t = \min\left(100, \sum_{i=1}^{t} \text{ActualProgress}_i\right)$$
3. **Mode Perhitungan Total Biaya Aktual**:
   - `cashflow_includes_procurement`: $\text{TotalActualCost} = \sum \text{CashOutCost}_i$
   - `separate_procurement_and_cashflow`: $\text{TotalActualCost} = \text{Total Procurement} + \sum \text{CashOutCost}_i$
4. **Perhitungan Akhir Untung / Rugi**:
   $$\text{Selisih Akhir (Rp)} = \text{Nilai Project} - \text{TotalActualCost}, \quad \text{Margin (\%)} = \left(\frac{\text{Selisih Akhir}}{\text{Nilai Project}}\right) \times 100\%$$

---

## 5. Sistem Database Arsip Proyek Tanpa MySQL (Embedded Local DB)

1. **File JSON Database Fisik (`database/projects_archive.json`)**: Auto-save melalui endpoint lokal `/api/archive-db` pada [`vite.config.ts`](file:///c:/Project%20Tracking%20Management/vite.config.ts).
2. **Browser IndexedDB (`Project_Tracking_Archive_DB_v1`)**: Penyimpanan lokal berkapasitas besar untuk mode offline dan foto dokumentasi.
3. **Manajemen Arsip Proyek**: Pencarian, filter proyek aktif/arsip, serta **Backup (`.json`)** dan **Restore Database**.

---

## 6. Fitur Save Excel (.xls) & Save PDF Resmi

- **Save Excel (`.xls`)**: Menghasilkan laporan spreadsheet Microsoft Excel lengkap berformat tabel rapi untuk seluruh 6 tahapan.
- **Save PDF**: Mencetak laporan khusus berformat **A4 Portrait** yang hanya menampilkan data inti hasil input (tanpa form, tombol, atau elemen UI aplikasi), dilengkapi ringkasan eksekutif, tabel rapi, grafik vektor Kurva S, lampiran foto dokumentasi, dan blok pengesahan tanda tangan.

---

## 7. Struktur Folder & Penjelasan File Source Code

```text
c:\Project Tracking Management\
├── database\
│   └── projects_archive.json              # File database lokal (diabaikan dari Git via .gitignore)
├── src\
│   ├── components\
│   │   ├── Step1And2ProjectProcurement.tsx # Tahap 1, 2 (Persiapan Project) & 3 (Procurement)
│   │   ├── Step3TimeLogsAndCashFlow.tsx    # Tahap 4 (Time Logs + Upload Foto) & 5 (BAST & Invoice Admin)
│   │   ├── Step4SCurveAndProfitLoss.tsx    # Tahap 6 (Grafik Kurva S, Tabel & Evaluasi Untung/Rugi)
│   │   ├── PrintableProjectReport.tsx      # Template dokumen cetak/Save PDF khusus data inti (A4 Portrait)
│   │   └── ArchiveDatabaseModal.tsx        # Modal Manajemen Database Arsip Proyek
│   ├── data\
│   │   └── initialProjects.ts              # State awal kosong & factory proyek baru kosong
│   ├── utils\
│   │   ├── scurveCalculations.ts           # Perhitungan Kurva S, progress %, cash flow & Untung/Rugi
│   │   ├── localArchiveDb.ts               # Engine database lokal (File JSON + IndexedDB)
│   │   └── exportExcelAndPdf.ts            # Generator file laporan Microsoft Excel (.xls)
│   ├── types.ts                            # Definisi tipe data TypeScript
│   ├── App.tsx                             # Komponen utama aplikasi
│   ├── main.tsx                            # Entry point React DOM
│   └── index.css                           # Tailwind CSS & aturan cetak A4 Landscape
├── index.html                              # Template HTML utama
├── vite.config.ts                          # Konfigurasi Vite + Middleware Database Lokal
├── package.json                            # Daftar dependensi
├── JALANKAN_APLIKASI.bat                   # Shortcut Windows untuk menjalankan aplikasi
└── README.md                               # Dokumentasi proyek
```

---

## 8. Cara Menjalankan Aplikasi

### Cara 1: Klik 2x File Shortcut (Windows)
1. Buka folder proyek di Windows Explorer.
2. Klik 2x pada file **`JALANKAN_APLIKASI.bat`**.
3. Browser akan otomatis terbuka ke **`http://localhost:5173/`**.

### Cara 2: Melalui Terminal / PowerShell
```powershell
npm.cmd install
npm.cmd run dev
```
Lalu buka **`http://localhost:5173/`** di browser.
