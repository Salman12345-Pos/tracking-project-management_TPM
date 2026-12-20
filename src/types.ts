export type ProcurementCategory = 'Barang' | 'Jasa';

export type PreparationDocType =
  | 'Surat Penugasan'
  | 'Surat Jalan'
  | 'Surat Material'
  | 'Surat Izin Kerja (SIK)'
  | 'Berita Acara Survey'
  | 'Dokumen Lainnya';

export type AdminForwardStatus =
  | 'Belum Diteruskan'
  | 'Sudah Diteruskan ke Admin'
  | 'Diterima & Diverifikasi Admin';

export interface ProjectPreparationDoc {
  id: string;
  docType: PreparationDocType;
  docNumber: string; // Nomor Surat (misal: 012/SP-CDW/X/2026)
  title: string; // Perihal / Nama Surat Persiapan
  date: string;
  handledByPic: string; // PIC (Personal In Charge) yang mengurus
  adminForwardStatus: AdminForwardStatus; // Status penerusan surat ke bagian Admin
  adminReceivedBy: string; // Nama bagian Admin penerima
  notes?: string;
}

export interface ProcurementItem {
  id: string;
  itemName: string; // Nama Barang atau Jasa
  category: ProcurementCategory; // 'Barang' | 'Jasa'
  qty: number;
  unit: string; // Unit, Paket, Lot, Set, Lisensi, dll.
  unitPrice: number; // Harga satuan (Rp)
  totalPrice: number; // Total harga rupiah (qty * unitPrice)
  vendor: string; // Nama vendor / supplier
  handledByPic: string; // PIC yang mengurus procurement ini
  adminForwardStatus: AdminForwardStatus; // Surat/PO diteruskan ke bagian Admin
  notes?: string;
}

export interface TimeLogPhoto {
  id: string;
  title: string; // Keterangan dokumentasi / foto progress
  dataUrl: string; // Base64 / Data URI gambar dokumentasi
  uploadedAt: string;
}

export interface TimeLogEntry {
  id: string;
  periodLabel: string; // Contoh: "Minggu 1", "Minggu 2"
  dateRange: string; // Contoh: "01 Okt - 07 Okt 2026"
  activity: string; // Aktivitas pengerjaan pada time log ini
  plannedProgress: number; // Target rencana progress pada periode ini (%)
  actualProgress: number; // Progress berjalan pada periode ini (%)
  cashOutCost: number; // Cost / biaya (cash flow) keluar pada periode ini (Rp)
  costDescription: string; // Rincian pengeluaran biaya pada time log ini
  status: 'Selesai' | 'Berjalan' | 'Belum Mulai';
  photos: TimeLogPhoto[]; // Daftar gambar atau dokumentasi untuk setiap progress/tahapan
}

export interface BASTAndAdminBilling {
  bastNumber: string; // Nomor Berita Acara Serah Terima
  bastDate: string;
  bastClientSigner: string; // Perwakilan klien penandatangan BAST
  sentToAdminStatus:
    | 'Belum Dikirim ke Admin'
    | 'Sudah Dikirim ke Bagian Admin'
    | 'Invoice Diproses Admin'
    | 'Penagihan Selesai (Lunas)';
  sentToAdminDate: string;
  adminPicName: string; // Nama staf Admin yang memproses Invoice/Penagihan
  invoiceNumber: string; // Nomor Invoice Penagihan
  invoiceDate: string;
  invoiceAmount: number; // Nominal tagihan (Rp)
  taxInvoiceNumber: string; // Nomor Faktur Pajak / Kwitansi
  includedDocuments: string[]; // Contoh: ["BAST Asli", "Invoice", "Kwitansi", "Faktur Pajak", "Surat Jalan"]
  paymentStatus:
    | 'Draft / Persiapan BAST'
    | 'Menunggu Verifikasi Admin'
    | 'Invoice Terkirim ke Klien'
    | 'Lunas 100% (Paid)';
  adminNotes: string; // Catatan penagihan & administrasi lainnya
}

export type CostCalculationMode =
  | 'cashflow_includes_procurement'
  | 'separate_procurement_and_cashflow';

export interface CDWProject {
  id: string;
  projectCode: string;
  projectName: string; // > Nama Project
  // Revisi 1: PM = Penanggung Jawab, PIC = Personal In Charge
  pmName: string; // PM = Penanggung Jawab
  pmRole: string; // Jabatan PM
  picName: string; // PIC = Personal In Charge (mengurus Persiapan Project & Procurement)
  picRole: string; // Jabatan PIC
  adminName: string; // Bagian Admin (penerima surat persiapan, procurement & BAST/Invoice)
  clientName: string; // Nama Klien / Pemberi Kerja
  startDate: string;
  targetEndDate: string;
  projectValue: number; // > Nilai Project (Rupiah)
  costMode: CostCalculationMode;
  // Revisi 2: Tahap Persiapan Project sebelum Procurement
  preparations: ProjectPreparationDoc[];
  // Tahap Procurement Barang & Jasa
  procurements: ProcurementItem[];
  // Revisi 3: Time Logs + Dokumentasi Gambar
  timeLogs: TimeLogEntry[];
  // Revisi 4: Setelah BAST Kirim ke Bagian Admin untuk Invoice / Penagihan dan lainnya
  bastAndBilling: BASTAndAdminBilling;
  // Revisi 6: Status Arsip Database Lokal
  isArchived?: boolean;
  updatedAt?: string;
  notes?: string;
}

export interface ComputedTimeLogPoint {
  index: number;
  id: string;
  periodLabel: string;
  dateRange: string;
  activity: string;
  plannedInc: number;
  actualInc: number;
  cashOutInc: number;
  plannedCum: number; // 0 - 100%
  actualCum: number; // 0 - 100%
  deviationPct: number;
  cashOutCum: number; // Kumulatif biaya keluar (Rp)
  cashOutPctOfProject: number;
  earnedValueRp: number;
  projectValueLine: number;
  netPositionAtPeriod: number;
  photoCount: number;
}

export interface ProjectSummaryAnalytics {
  projectValue: number;
  totalPreparationDocs: number;
  preparationForwardedCount: number;
  totalProcurementBarang: number;
  totalProcurementJasa: number;
  totalProcurement: number;
  totalTimeLogCashOut: number;
  totalActualCost: number;
  totalPhotosCount: number;
  // Progress & Completion
  totalPlannedPct: number;
  totalActualPct: number; // 0% - 100%
  remainingProgressPct: number;
  isCompleted: boolean;
  deviationPct: number;
  // Untung / Rugi (Profit & Loss)
  profitOrLossAmount: number;
  profitOrLossPct: number;
  financialStatus: 'UNTUNG' | 'RUGI' | 'IMPAS';
  earnedValueRp: number;
  currentMarginOnProgress: number;
  curvePoints: ComputedTimeLogPoint[];
}
