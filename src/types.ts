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
  docNumber: string;
  title: string;
  date: string;
  handledByPic: string;
  adminForwardStatus: AdminForwardStatus;
  adminReceivedBy: string;
  notes?: string;
}

export interface ProcurementItem {
  id: string;
  itemName: string;
  category: ProcurementCategory;
  qty: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  vendor: string;
  handledByPic: string;
  adminForwardStatus: AdminForwardStatus;
  notes?: string;
}

export interface TimeLogPhoto {
  id: string;
  title: string;
  dataUrl: string;
  uploadedAt: string;
}

export interface TimeLogEntry {
  id: string;
  periodLabel: string;
  dateRange: string;
  activity: string;
  plannedProgress: number;
  actualProgress: number;
  cashOutCost: number;
  costDescription: string;
  status: 'Selesai' | 'Berjalan' | 'Belum Mulai';
  photos: TimeLogPhoto[];
}

export interface BASTAndAdminBilling {
  bastNumber: string;
  bastDate: string;
  bastClientSigner: string;
  sentToAdminStatus:
    | 'Belum Dikirim ke Admin'
    | 'Sudah Dikirim ke Bagian Admin'
    | 'Invoice Diproses Admin'
    | 'Penagihan Selesai (Lunas)';
  sentToAdminDate: string;
  adminPicName: string;
  invoiceNumber: string;
  invoiceDate: string;
  invoiceAmount: number;
  taxInvoiceNumber: string;
  includedDocuments: string[];
  paymentStatus:
    | 'Draft / Persiapan BAST'
    | 'Menunggu Verifikasi Admin'
    | 'Invoice Terkirim ke Klien'
    | 'Lunas 100% (Paid)';
  adminNotes: string;
}

export type CostCalculationMode =
  | 'cashflow_includes_procurement'
  | 'separate_procurement_and_cashflow';

export interface Project {
  id: string;
  projectCode: string;
  projectName: string;
  pmName: string;
  pmRole: string;
  picName: string;
  picRole: string;
  adminName: string;
  clientName: string;
  startDate: string;
  targetEndDate: string;
  projectValue: number;
  costMode: CostCalculationMode;
  preparations: ProjectPreparationDoc[];
  procurements: ProcurementItem[];
  timeLogs: TimeLogEntry[];
  bastAndBilling: BASTAndAdminBilling;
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
  plannedCum: number;
  actualCum: number;
  deviationPct: number;
  cashOutCum: number;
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
  totalPlannedPct: number;
  totalActualPct: number;
  remainingProgressPct: number;
  isCompleted: boolean;
  deviationPct: number;
  profitOrLossAmount: number;
  profitOrLossPct: number;
  financialStatus: 'UNTUNG' | 'RUGI' | 'IMPAS';
  earnedValueRp: number;
  currentMarginOnProgress: number;
  curvePoints: ComputedTimeLogPoint[];
}
