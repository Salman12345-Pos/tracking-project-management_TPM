# Sistem Tracking Project Management & Evaluasi Kurva S — PT Cipta Duta Wacana

Aplikasi web manajemen pelacakan proyek (*Project Tracking Management*) yang dirancang khusus sesuai alur operasional **PT Cipta Duta Wacana**. Sistem ini mengelola perjalanan proyek secara menyeluruh mulai dari penetapan **PM (Penanggung Jawab)** dan **PIC (Personal In Charge)**, pengurusan **Persiapan Project** (Surat Penugasan, Surat Jalan, Surat Material), **Procurement Barang & Jasa**, pencatatan **Time Logs / Timeline Pengerjaan** beserta **Progress (menuju 100% Completion)**, **Pengeluaran Biaya (Cash Flow)**, **Upload Foto Dokumentasi**, **Penyerahan BAST ke Bagian Admin untuk Invoice/Penagihan**, hingga **Visualisasi Grafik Kurva S** yang menentukan apakah proyek telah **Completed (100%)** serta **Untung atau Rugi**.

---

## Daftar Isi
1. [Struktur Peran & Tanggung Jawab (PM, PIC, Admin)](#1-struktur-peran--tanggung-jawab-pm-pic-admin)
2. [Alur Kerja Sistem (6 Tahapan End-to-End Flow)](#2-alur-kerja-sistem-6-tahapan-end-to-end-flow)
3. [Detail Spesifik Setiap Tahapan Aplikasi](#3-detail-spesifik-setiap-tahapan-aplikasi)
4. [Rumus & Logika Perhitungan Kurva S serta Untung / Rugi](#4-rumus--logika-perhitungan-kurva-s-serta-untung--rugi)
5. [Sistem Database Arsip Proyek Tanpa MySQL (Embedded Local DB)](#5-sistem-database-arsip-proyek-tanpa-mysql-embedded-local-db)
6. [Fitur Save Excel (.xls) & Save PDF Resmi](#6-fitur-save-excel-xls--save-pdf-resmi)
7. [Struktur Folder & Penjelasan File Source Code](#7-struktur-folder--penjelasan-file-source-code)
8. [Skenario 3 Proyek Contoh Bawaan](#8-skenario-3-proyek-contoh-bawaan)
9. [Cara Menjalankan Aplikasi](#9-cara-menjalankan-aplikasi)

---

## 1. Struktur Peran & Tanggung Jawab (PM, PIC, Admin)

Di dalam aplikasi ini, struktur organisasi proyek **PT Cipta Duta Wacana** dibagi menjadi 3 peran utama yang saling terhubung dari awal hingga penutupan proyek:

| Kode Peran | Definisi Resmi di Sistem | Tanggung Jawab Utama dalam Alur Proyek |
| :--- | :--- | :--- |
| **PM** | **Penanggung Jawab** (*Project Manager*) | Bertanggung jawab penuh atas keberhasilan proyek, menyetujui penugasan, memantau pencapaian Kurva S (100% Completion), mengawasi margin keuntungan/kerugian proyek, dan menandatangani pengesahan laporan akhir. |
| **PIC** | **Personal In Charge** (*Pelaksana Proyek*) | Mengurus dokumen **Persiapan Project** (*Surat Penugasan, Surat Jalan, Surat Material, SIK, dll.*) dan daftar **Procurement (Barang & Jasa)**, meneruskan berkas/surat ke **Bagian Admin**, menginput progress pengerjaan & foto dokumentasi pada **Time Logs**, serta menyerahkan **BAST** ke Bagian Admin. |
| **Bagian Admin** | **Administrasi & Keuangan (Finance/Billing)** | Menerima dan memverifikasi surat-surat dari tahap **Persiapan Project** serta dokumen/PO **Procurement** yang diteruskan oleh PIC. Setelah pekerjaan mencapai 100% dan **BAST** terbit, Bagian Admin memproses **Invoice, Faktur Pajak, Kwitansi**, dan melacak status pembayaran klien hingga **Lunas (Paid)**. |

---

## 2. Alur Kerja Sistem (6 Tahapan End-to-End Flow)

Berikut adalah diagram alur kerja proyek dari awal hingga evaluasi akhir Kurva S:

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
- **Nilai Project (Rupiah)**: Input nilai kontrak proyek dalam satuan Rupiah (`Rp`). Sistem langsung menampilkan panel komparasi otomatis antara **Nilai Kontrak Project**, **Total Nilai Procurement (Barang + Jasa)**, dan **Selisih Sisa Nilai Project**.

### Tahap 2: Persiapan Project (Sebelum Tahapan Procurement)
- Dikerjakan sebelum masuk ke pengadaan barang/jasa.
- Menyediakan form dan tabel dokumen persiapan yang mencakup:
  - **Jenis Surat Persiapan**:
    1. `Surat Penugasan`
    2. `Surat Jalan`
    3. `Surat Material`
    4. `Surat Izin Kerja (SIK)`
    5. `Berita Acara Survey`
    6. `Dokumen Lainnya`
  - **Nomor Surat, Perihal/Uraian Dokumen, dan Tanggal Surat**.
  - **Diurus Oleh (PIC)**: Tercatat atas nama PIC proyek.
  - **Status Diteruskan ke Bagian Admin**:
    - `⏳ Belum Diteruskan`
    - `📤 Sudah Diteruskan ke Admin`
    - `✅ Diterima & Diverifikasi Admin`
  - Dilengkapi tombol cepat **"Teruskan Semua Surat ke Bagian Admin"**.

### Tahap 3: Procurement Barang & Jasa (Dari Nilai Project)
- Menyediakan form input baris baru (`row`) dan tabel daftar pengadaan yang memisahkan kategori **`📦 Barang`** dan **`🛠️ Jasa`**.
- Setiap baris mencatat:
  - **Nama Barang / Jasa Procurement**
  - **Kategori** (`Barang` / `Jasa`)
  - **Qty & Satuan** (`Unit`, `Paket`, `Lot`, `Set`, `Titik`, dll.)
  - **Harga Satuan (Rp)** dan **Total Harga (Rp)** (`Qty × Harga Satuan`)
  - **PIC Pengurus** & **Status Penerusan ke Bagian Admin**
- Pada bagian bawah tabel terdapat baris rekapitulasi otomatis **Total Harga Procurement (Barang + Jasa)** beserta persentasenya terhadap **Nilai Project**.

### Tahap 4: Time Logs / Timeline Pengerjaan, Progress (%), Cash Flow Keluar & Dokumentasi Gambar
- **Bar Indikator Completion 100%**: Menampilkan progress bar visual dari `0%` hingga `100% (PROJECT COMPLETED)`, total rencana timeline, progress terealisasi, sisa progress menuju 100%, serta jumlah foto dokumentasi yang tersimpan.
- **Tabel Interaktif Time Logs**:
  - **Time Log / Periode**: Label tahapan (misal `Minggu 1`, `Minggu 2`, dst.).
  - **Tanggal Timeline**: Rentang tanggal pelaksanaan tahapan tersebut.
  - **Aktivitas Pengerjaan Project & Catatan Pengeluaran Kas**.
  - **Rencana (%)**: Target bobot rencana pada periode tersebut.
  - **Progress Berjalan (%) & Kumulatif (%)**: Persentase capaian fisik pada periode tersebut dan akumulasinya hingga mencapai **100% Complete**.
  - **Cost / Cash Flow Keluar (Rp) & Kumulatif Cost (Rp)**: Jumlah uang/biaya yang keluar pada periode Time Log tersebut beserta akumulasinya.
  - **Daftar Gambar / Dokumentasi Progress**:
    - Setiap baris Time Log memiliki tombol **`+ Upload Foto`** yang mendukung unggah banyak gambar sekaligus (`.jpg`, `.png`, `.webp`).
    - Gambar otomatis dikompresi di sisi klien (maksimal lebar `900px`, JPEG quality `0.82`) agar tajam namun hemat ruang penyimpanan database lokal.
    - Setiap thumbnail foto dapat diberi keterangan/judul, dihapus, atau diklik untuk membuka **Lightbox Preview Ukuran Penuh**.
- **Tombol Otomasi Cerdas**:
  - **`Bagi Cash Flow dari Total Procurement`**: Membagi total nilai procurement secara proporsional ke kolom Cash Flow di setiap Time Log sesuai bobot rencana.
  - **`Genapkan Progress Completion 100%`**: Menyesuaikan progress berjalan hingga mencapai tepat `100% (Completed)`.

### Tahap 5: Setelah BAST (100%) ➔ Kirim ke Bagian Admin untuk Invoice & Penagihan
- Setelah pengerjaan fisik selesai dan BAST ditandatangani, tahap ini menghubungkan tim proyek (PM & PIC) dengan **Bagian Admin**:
  - **Bagian A — Berita Acara Serah Terima (BAST)**:
    - Input **Nomor BAST**, **Tanggal BAST**, **Pejabat Klien Penandatangan BAST**, **Status Penyerahan ke Admin** (`Belum Dikirim ke Admin`, `Sudah Dikirim ke Bagian Admin`, `Invoice Diproses Admin`, `Penagihan Selesai / Lunas`), serta tombol 1-klik **"Kirim Berkas BAST ke Bagian Admin Sekarang"**.
  - **Bagian B — Proses Invoice, Faktur Pajak & Dokumen Penagihan (Oleh Bagian Admin)**:
    - Input **Nomor Invoice**, **Nomor Faktur Pajak / Kwitansi**, dan **Nominal Penagihan Invoice (Rp)**.
    - **Daftar Berkas Lampiran Penagihan**: Tag interaktif untuk mencatat kelengkapan dokumen penagihan (seperti *BAST Asli*, *Invoice & Kwitansi Bermeterai*, *Faktur Pajak PPN 11%*, *Surat Jalan & Daftar Material*, *Laporan Dokumentasi 100%*).
    - **Status Pembayaran Klien**: `Draft / Persiapan BAST` $\rightarrow$ `Menunggu Verifikasi Admin` $\rightarrow$ `Invoice Terkirim ke Klien` $\rightarrow$ `Lunas 100% (Paid)`.

### Tahap 6: Grafik Kurva S & Kesimpulan Akhir (Complete 100% & Untung / Rugi)
- **Kartu 1 — Status Penyelesaian Project**:
  - Menampilkan badge tegas **`100% COMPLETED`** apabila akumulasi progress berjalan mencapai `100%`, atau **`IN PROGRESS (X%)`** beserta sisa persentase pekerjaan apabila belum mencapai 100%.
- **Kartu 2 — Kesimpulan Finansial Project (Untung / Rugi)**:
  - Menampilkan vonis finansial proyek secara otomatis:
    - **`PROJECT UNTUNG (PROFIT)`** (Hijau) apabila total biaya keluar lebih kecil dari Nilai Project.
    - **`PROJECT RUGI (OVERBUDGET)`** (Merah) apabila total biaya keluar melebihi Nilai Project.
    - **`PROJECT IMPAS (BREAK-EVEN)`** apabila total biaya keluar sama dengan Nilai Project.
- **Grafik Kurva S Interaktif (2 Mode Visualisasi)**:
  1. **Mode Kurva S Progress & Biaya (%)**:
     - Garis Biru Putus-putus: *Kurva S Rencana Timeline (%)*
     - Garis Hijau Emerald Tebal + Area: *Kurva S Progress Project Berjalan (%)* menuju garis batas `100% Completion`
     - Garis Merah Rose: *Kurva S Cost / Cash Flow Keluar (% terhadap Nilai Project)*
     - Histogram Bar Hijau Muda: *Progress Periode Ini (%)*
  2. **Mode Kurva S Nilai Rupiah (Rp)**:
     - Garis Referensi Pagu *Nilai Project (Rp)*
     - Garis Hijau *Nilai Hasil Progress Berjalan / Earned Value (Rp)*
     - Garis Merah *Kumulatif Cost / Cash Flow Keluar (Rp)*
- **Tabel Matriks Perjalanan Kurva S & Blok Pengesahan Tanda Tangan**:
  - Menampilkan rekap angka per periode Time Log (Kumulatif Rencana %, Kumulatif Progress %, Cash Flow Periode Rp, Kumulatif Cost Rp, dan Selisih Margin Untung/Rugi per periode), ditutup dengan kolom tanda tangan resmi **PM (Penanggung Jawab)**, **PIC (Personal In Charge)**, dan **Bagian Admin**.

---

## 4. Rumus & Logika Perhitungan Kurva S serta Untung / Rugi

Seluruh perhitungan matematis berada di [`src/utils/scurveCalculations.ts`](file:///c:/Project%20Tracking%20Management/src/utils/scurveCalculations.ts):

1. **Total Nilai Procurement**:
   $$\text{Total Procurement} = \sum (\text{Qty}_{\text{Barang}} \times \text{Harga}_{\text{Barang}}) + \sum (\text{Qty}_{\text{Jasa}} \times \text{Harga}_{\text{Jasa}})$$

2. **Kumulatif Progress pada Time Log ke-$t$**:
   $$\text{PlannedCum}_t = \min\left(100, \sum_{i=1}^{t} \text{PlannedProgress}_i\right)$$
   $$\text{ActualCum}_t = \min\left(100, \sum_{i=1}^{t} \text{ActualProgress}_i\right)$$
   Proyek dinyatakan **COMPLETED** apabila $\text{ActualCum}_{\text{akhir}} \ge 100\%$.

3. **Dua Mode Perhitungan Total Biaya Aktual ($\text{TotalActualCost}$)**:
   - **Mode 1 (`cashflow_includes_procurement` — Default)**: Cash Flow yang dicatat pada Time Logs sudah merepresentasikan seluruh pengeluaran uang proyek (baik pembayaran ke vendor procurement maupun biaya operasional lapangan).
     $$\text{TotalActualCost} = \sum_{i=1}^{n} \text{CashOutCost}_i$$
   - **Mode 2 (`separate_procurement_and_cashflow`)**: Cash Flow pada Time Logs hanya mencatat biaya operasional lapangan di luar tabel Procurement, sehingga:
     $$\text{TotalActualCost} = \text{Total Procurement} + \sum_{i=1}^{n} \text{CashOutCost}_i$$

4. **Persentase Biaya Keluar terhadap Nilai Project (untuk Plot Kurva S Biaya %)**:
   $$\text{CashOutPct}_t = \left(\frac{\text{EffectiveCumCost}_t}{\text{Nilai Project}}\right) \times 100\%$$

5. **Perhitungan Akhir Untung / Rugi ($\text{Profit / Loss}$)**:
   $$\text{Selisih Akhir (Rp)} = \text{Nilai Project} - \text{TotalActualCost}$$
   $$\text{Margin (\%)} = \left(\frac{\text{Selisih Akhir (Rp)}}{\text{Nilai Project}}\right) \times 100\%$$
   - Jika $\text{Selisih Akhir} > 0 \implies \textbf{UNTUNG (PROFIT)}$
   - Jika $\text{Selisih Akhir} < 0 \implies \textbf{RUGI (OVERBUDGET)}$
   - Jika $\text{Selisih Akhir} = 0 \implies \textbf{IMPAS (BREAK-EVEN)}$

---

## 5. Sistem Database Arsip Proyek Tanpa MySQL (Embedded Local DB)

Sesuai spesifikasi bahwa arsip setiap proyek harus tersimpan di dalam database **tanpa memerlukan koneksi ke server database eksternal seperti MySQL**, aplikasi ini mengimplementasikan arsitektur **Dual-Layer Embedded Local Database**:

1. **Lapisan Utama — File JSON Database Fisik (`database/cdw_projects_archive.json`)**:
   - Di dalam [`vite.config.ts`](file:///c:/Project%20Tracking%20Management/vite.config.ts), terpasang plugin server internal `localFileDatabasePlugin()` yang menyediakan endpoint lokal `GET /api/archive-db` dan `POST /api/archive-db`.
   - Setiap kali pengguna mengubah data proyek, menambah surat persiapan, menginput procurement, atau mengunggah foto dokumentasi Time Logs, sistem melakukan *auto-save* (dengan *debounce* 300ms) langsung ke file fisik **`c:\Project Tracking Management\database\cdw_projects_archive.json`**.
2. **Lapisan Kedua — Browser IndexedDB (`CDW_Archive_Database_v1`)**:
   - Dikelola oleh [`src/utils/localArchiveDb.ts`](file:///c:/Project%20Tracking%20Management/src/utils/localArchiveDb.ts) menggunakan penyimpanan objek `IndexedDB` berkapasitas besar untuk memastikan foto-foto dokumentasi proyek tetap tersimpan aman meskipun digunakan secara *offline*.
3. **Manajemen Arsip Proyek (`ArchiveDatabaseModal.tsx`)**:
   - Melalui tombol **`Arsip Database`** di bilah navigasi atas, pengguna dapat melihat daftar seluruh proyek, memfilter proyek berdasarkan status (**Proyek Aktif** vs **Arsip Selesai**), mencari berdasarkan nama/kode/PM/PIC/klien, menandai proyek sebagai **Diarsipkan**, serta melakukan **Backup (`.cdwdb.json`)** dan **Restore Database**.

---

## 6. Fitur Save Excel (.xls) & Save PDF Resmi

- **Save Excel (`.xls`) — [`src/utils/exportExcelAndPdf.ts`](file:///c:/Project%20Tracking%20Management/src/utils/exportExcelAndPdf.ts)**:
  - Menghasilkan file spreadsheet Microsoft Excel (`Laporan_Project_<Kode>_PT_Cipta_Duta_Wacana.xls`) berbasis XML/HTML Workbook yang langsung rapi saat dibuka di Microsoft Excel (lengkap dengan warna header, border sel, penggabungan kolom, dan format mata uang Rupiah).
  - Mencakup 6 bagian tabel lengkap:
    1. Identitas Project, PM (Penanggung Jawab), PIC (Personal In Charge) & Nilai Kontrak
    2. Tabel Persiapan Project & Status Penerusan ke Bagian Admin
    3. Tabel Procurement Barang & Jasa beserta Rekapitulasi
    4. Tabel Time Logs, Progress (%), Cash Flow Keluar & Daftar Dokumentasi Foto
    5. Tabel Penyerahan BAST & Penagihan Invoice oleh Bagian Admin
    6. Tabel Kesimpulan Akhir Kurva S (Status Completion & Untung/Rugi)
- **Save PDF / Cetak Laporan Resmi A4**:
  - Menggunakan stylesheet cetak `@media print` (`A4 Landscape`) di [`src/index.css`](file:///c:/Project%20Tracking%20Management/src/index.css) yang secara otomatis menampilkan **Kop Surat Resmi PT CIPTA DUTA WACANA** di bagian atas halaman dan **Blok Tanda Tangan Pengesahan (PM, PIC, dan Bagian Admin)** di bagian akhir halaman.

---

## 7. Struktur Folder & Penjelasan File Source Code

```text
c:\Project Tracking Management\
├── database\
│   └── cdw_projects_archive.json          # File database fisik tempat seluruh arsip proyek tersimpan otomatis
├── src\
│   ├── components\
│   │   ├── Step1And2ProjectProcurement.tsx # Tahap 1 (Identitas, PM, PIC, Nilai Project), Tahap 2 (Persiapan Project), & Tahap 3 (Procurement)
│   │   ├── Step3TimeLogsAndCashFlow.tsx    # Tahap 4 (Time Logs, Progress 100%, Cash Flow, Upload Foto) & Tahap 5 (BAST & Invoice Admin)
│   │   ├── Step4SCurveAndProfitLoss.tsx    # Tahap 6 (Grafik Kurva S, Tabel Perjalanan Kurva S, Vonis Complete & Untung/Rugi, Blok Tanda Tangan)
│   │   └── ArchiveDatabaseModal.tsx        # Modal Manajemen Database Arsip Proyek (Pencarian, Filter Aktif/Arsip, Backup & Restore DB)
│   ├── data\
│   │   └── initialProjects.ts              # Data awal 3 skenario proyek PT Cipta Duta Wacana beserta ilustrasi foto dokumentasi SVG
│   ├── utils\
│   │   ├── scurveCalculations.ts           # Logika perhitungan Kurva S, kumulatif progress %, cash flow, dan evaluasi Untung/Rugi
│   │   ├── localArchiveDb.ts               # Engine sinkronisasi database lokal (File JSON Database + IndexedDB + LocalStorage)
│   │   └── exportExcelAndPdf.ts            # Generator file laporan Microsoft Excel (.xls) berformat tabel lengkap
│   ├── types.ts                            # Definisi tipe data TypeScript (CDWProject, ProjectPreparationDoc, ProcurementItem, TimeLogEntry, BASTAndAdminBilling)
│   ├── App.tsx                             # Komponen utama aplikasi, navigasi proyek, ringkasan KPI atas, dan integrasi seluruh tahapan
│   ├── main.tsx                            # Entry point React DOM
│   └── index.css                           # Konfigurasi Tailwind CSS & aturan cetak A4 Landscape (@media print)
├── index.html                              # Template HTML utama aplikasi
├── vite.config.ts                          # Konfigurasi Vite + Plugin Middleware Database Lokal (/api/archive-db)
├── package.json                            # Daftar dependensi (React 18, Recharts, Lucide Icons, Tailwind CSS, Vite)
├── JALANKAN_APLIKASI.bat                   # Script shortcut Windows untuk menyalakan server & membuka browser secara otomatis
└── README.md                               # Dokumentasi lengkap proyek ini
```

---

## 8. Skenario 3 Proyek Contoh Bawaan

Aplikasi dilengkapi 3 proyek contoh di [`src/data/initialProjects.ts`](file:///c:/Project%20Tracking%20Management/src/data/initialProjects.ts) untuk mendemonstrasikan berbagai kondisi Kurva S dan finansial:

1. **`CDW-2026-001` — Implementasi Infrastruktur Server, Data Center & Jaringan Fiber Optik**
   - **PM**: Ir. Bambang Wijaya, MT. | **PIC**: Hendra Pratama, ST. | **Admin**: Siti Aminah, SE.
   - **Nilai Project**: `Rp 1.500.000.000`
   - **Total Procurement & Cash Flow Keluar**: `Rp 1.125.000.000`
   - **Status Akhir**: **100% COMPLETED** | **UNTUNG `+Rp 375.000.000` (`+25,00%`)** | **BAST & Invoice Lunas 100%**.
2. **`CDW-2026-002` — Pengadaan & Integrasi Smart CCTV AI dan Access Control Gedung**
   - **PM**: Ir. Bambang Wijaya, MT. | **PIC**: Rina Kusuma, S.Kom | **Admin**: Siti Aminah, SE.
   - **Nilai Project**: `Rp 850.000.000`
   - **Status Akhir**: **SEDANG BERJALAN (`75,0%` Progress)** | Cash Flow terkendali di bawah anggaran.
3. **`CDW-2026-003` — Pengadaan & Instalasi Sistem UPS Modular 200 kVA & Panel LVMDP** *(Berstatus Diarsipkan)*
   - **PM**: Ir. H. Surya Darmawan | **PIC**: Dimas Aditya, ST. | **Admin**: Dewi Anggraini, SE.
   - **Nilai Project**: `Rp 600.000.000`
   - **Total Cost / Cash Flow Keluar**: `Rp 645.000.000`
   - **Status Akhir**: **100% COMPLETED** | **RUGI `-Rp 45.000.000` (`-7,50%` Overbudget)**.

---

## 9. Cara Menjalankan Aplikasi

### Cara 1: Klik 2x File Shortcut (Paling Praktis di Windows)
1. Buka folder `c:\Project Tracking Management` di Windows Explorer.
2. Klik 2x (**double-click**) pada file **`JALANKAN_APLIKASI.bat`**.
3. Browser akan otomatis terbuka ke alamat **`http://localhost:5173/`**.

### Cara 2: Melalui Terminal / PowerShell
1. Buka Terminal di direktori proyek:
   ```powershell
   cd "c:\Project Tracking Management"
   ```
2. Jalankan perintah berikut:
   ```powershell
   npm.cmd run dev
   ```
3. Buka browser dan akses **`http://localhost:5173/`**.
