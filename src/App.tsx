import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  Plus,
  FileSpreadsheet,
  Printer,
  RotateCcw,
  ChevronDown,
  CheckCircle2,
  Clock,
  UserCheck,
  ShieldCheck,
  Database,
} from 'lucide-react';
import { CDWProject } from './types';
import { INITIAL_CDW_PROJECTS } from './data/initialProjects';
import {
  calculateCDWProjectAnalytics,
  formatRupiah,
} from './utils/scurveCalculations';
import {
  DatabaseSyncStatus,
  loadProjectsFromLocalDatabase,
  saveProjectsToLocalDatabase,
} from './utils/localArchiveDb';
import { exportFormattedExcel } from './utils/exportExcelAndPdf';
import { Step1And2ProjectProcurement } from './components/Step1And2ProjectProcurement';
import { Step3TimeLogsAndCashFlow } from './components/Step3TimeLogsAndCashFlow';
import { Step4SCurveAndProfitLoss } from './components/Step4SCurveAndProfitLoss';
import { ArchiveDatabaseModal } from './components/ArchiveDatabaseModal';

export function App() {
  const [projects, setProjects] = useState<CDWProject[]>(INITIAL_CDW_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    INITIAL_CDW_PROJECTS[0]?.id || ''
  );
  const [isDbLoaded, setIsDbLoaded] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [dbStatus, setDbStatus] = useState<DatabaseSyncStatus>({
    engine: 'Embedded File JSON DB + IndexedDB (Tanpa MySQL)',
    filePath: 'database/cdw_projects_archive.json',
    lastSavedAt: null,
    isSyncedToDisk: true,
  });

  // Load dari Database Lokal saat aplikasi pertama kali dibuka
  useEffect(() => {
    let mounted = true;
    loadProjectsFromLocalDatabase(INITIAL_CDW_PROJECTS).then(({ projects: loaded, status }) => {
      if (!mounted) return;
      setProjects(loaded);
      setActiveProjectId(loaded[0]?.id || '');
      setDbStatus(status);
      setIsDbLoaded(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Auto-save setiap ada perubahan data ke Database Lokal (File JSON + IndexedDB)
  useEffect(() => {
    if (!isDbLoaded) return;
    const timer = setTimeout(() => {
      saveProjectsToLocalDatabase(projects).then((status) => {
        setDbStatus(status);
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [projects, isDbLoaded]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0],
    [projects, activeProjectId]
  );

  const analytics = useMemo(
    () => calculateCDWProjectAnalytics(activeProject),
    [activeProject]
  );

  const handleUpdateProject = (updated: CDWProject) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  // Buat Project Baru (Lengkap dengan Persiapan Project, Procurement, Time Logs & BAST Admin)
  const handleCreateNewProject = () => {
    const nextNum = projects.length + 1;
    const today = new Date().toISOString().slice(0, 10);
    const newPrj: CDWProject = {
      id: `cdw-prj-${Date.now()}`,
      projectCode: `CDW-2026-00${nextNum}`,
      projectName: `Project Baru PT Cipta Duta Wacana #${nextNum}`,
      pmName: 'Ir. Bambang Wijaya, MT.',
      pmRole: 'PM — Penanggung Jawab Project',
      picName: 'Hendra Pratama, ST.',
      picRole: 'PIC — Personal In Charge (Persiapan & Procurement)',
      adminName: 'Siti Aminah, SE. (Bagian Admin & Finance)',
      clientName: 'Nama Klien / Pemberi Kerja',
      startDate: today,
      targetEndDate: '2026-12-31',
      projectValue: 500000000,
      costMode: 'cashflow_includes_procurement',
      isArchived: false,
      updatedAt: new Date().toISOString(),
      preparations: [
        {
          id: `prep-${Date.now()}-1`,
          docType: 'Surat Penugasan',
          docNumber: `001/SP-CDW/XI/2026`,
          title: 'Surat Penugasan Tim Pelaksana & PIC Project',
          date: today,
          handledByPic: 'Hendra Pratama, ST.',
          adminForwardStatus: 'Sudah Diteruskan ke Admin',
          adminReceivedBy: 'Siti Aminah, SE.',
        },
        {
          id: `prep-${Date.now()}-2`,
          docType: 'Surat Jalan',
          docNumber: `002/SJ-CDW/XI/2026`,
          title: 'Surat Jalan Pengiriman Material & Perangkat Kerja',
          date: today,
          handledByPic: 'Hendra Pratama, ST.',
          adminForwardStatus: 'Sudah Diteruskan ke Admin',
          adminReceivedBy: 'Siti Aminah, SE.',
        },
        {
          id: `prep-${Date.now()}-3`,
          docType: 'Surat Material',
          docNumber: `003/SM-CDW/XI/2026`,
          title: 'Daftar Kebutuhan Material Utama Project',
          date: today,
          handledByPic: 'Hendra Pratama, ST.',
          adminForwardStatus: 'Sudah Diteruskan ke Admin',
          adminReceivedBy: 'Siti Aminah, SE.',
        },
      ],
      procurements: [
        {
          id: `proc-${Date.now()}-1`,
          itemName: 'Pengadaan Barang Utama Project',
          category: 'Barang',
          qty: 1,
          unit: 'Paket',
          unitPrice: 250000000,
          totalPrice: 250000000,
          vendor: 'Vendor Utama',
          handledByPic: 'Hendra Pratama, ST.',
          adminForwardStatus: 'Sudah Diteruskan ke Admin',
        },
        {
          id: `proc-${Date.now()}-2`,
          itemName: 'Jasa Instalasi & Implementasi',
          category: 'Jasa',
          qty: 1,
          unit: 'Paket',
          unitPrice: 100000000,
          totalPrice: 100000000,
          vendor: 'Tim Teknis',
          handledByPic: 'Hendra Pratama, ST.',
          adminForwardStatus: 'Sudah Diteruskan ke Admin',
        },
      ],
      timeLogs: [
        {
          id: `tl-${Date.now()}-1`,
          periodLabel: 'Minggu 1',
          dateRange: 'Minggu Ke-1',
          activity: 'Persiapan Surat Tugas, Kick-Off & Pengadaan Awal',
          plannedProgress: 25,
          actualProgress: 25,
          cashOutCost: 100000000,
          costDescription: 'DP Pengadaan Barang & Operasional',
          status: 'Selesai',
          photos: [],
        },
        {
          id: `tl-${Date.now()}-2`,
          periodLabel: 'Minggu 2',
          dateRange: 'Minggu Ke-2',
          activity: 'Delivery Barang (Surat Jalan) & Instalasi Tahap 1',
          plannedProgress: 35,
          actualProgress: 35,
          cashOutCost: 150000000,
          costDescription: 'Pelunasan Barang & Biaya Tim Lapangan',
          status: 'Selesai',
          photos: [],
        },
        {
          id: `tl-${Date.now()}-3`,
          periodLabel: 'Minggu 3',
          dateRange: 'Minggu Ke-3',
          activity: 'Integrasi Sistem & Pengujian Fungsi',
          plannedProgress: 25,
          actualProgress: 25,
          cashOutCost: 60000000,
          costDescription: 'Pembayaran Jasa Instalasi',
          status: 'Selesai',
          photos: [],
        },
        {
          id: `tl-${Date.now()}-4`,
          periodLabel: 'Minggu 4',
          dateRange: 'Minggu Ke-4',
          activity: 'UAT, Commissioning & Serah Terima (BAST 100%)',
          plannedProgress: 15,
          actualProgress: 15,
          cashOutCost: 40000000,
          costDescription: 'Pelunasan Akhir & Dokumentasi BAST',
          status: 'Selesai',
          photos: [],
        },
      ],
      bastAndBilling: {
        bastNumber: `BAST/CDW-2026-00${nextNum}/XI/2026`,
        bastDate: today,
        bastClientSigner: 'Perwakilan Klien',
        sentToAdminStatus: 'Sudah Dikirim ke Bagian Admin',
        sentToAdminDate: today,
        adminPicName: 'Siti Aminah, SE.',
        invoiceNumber: `INV/CDW/2026/00${nextNum}`,
        invoiceDate: today,
        invoiceAmount: 500000000,
        taxInvoiceNumber: '010.004-26.00000001',
        includedDocuments: [
          'Berita Acara Serah Terima (BAST)',
          'Invoice & Kwitansi',
          'Faktur Pajak',
          'Surat Jalan & Surat Material',
        ],
        paymentStatus: 'Invoice Terkirim ke Klien',
        adminNotes: 'Berkas BAST telah diserahkan ke Admin untuk penagihan.',
      },
    };

    setProjects((prev) => [...prev, newPrj]);
    setActiveProjectId(newPrj.id);
  };

  const handleToggleArchiveProject = (id: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isArchived: !p.isArchived } : p))
    );
  };

  const handleDeleteProject = (id: string) => {
    if (projects.length <= 1) return;
    const filtered = projects.filter((p) => p.id !== id);
    setProjects(filtered);
    if (activeProject.id === id) {
      setActiveProjectId(filtered[0].id);
    }
  };

  const handleResetDemo = () => {
    setProjects(INITIAL_CDW_PROJECTS);
    setActiveProjectId(INITIAL_CDW_PROJECTS[0].id);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* KOP SURAT RESMI SAAT CETAK / SAVE PDF */}
      <div className="print-only p-4 mb-4 border-b-4 border-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">
              PT CIPTA DUTA WACANA
            </h1>
            <p className="text-xs text-slate-600">
              Laporan Resmi Tracking Project Management, Persiapan, Procurement, Time Logs, BAST
              Admin & Evaluasi Kurva S
            </p>
          </div>
          <div className="text-right text-xs font-mono">
            <div className="font-bold text-slate-900">Kode: {activeProject.projectCode}</div>
            <div>
              Tanggal Cetak:{' '}
              {new Date().toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-lg no-print">
        <div className="max-w-[1460px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center shadow-md">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-white">
                  Tracking Project Management
                </span>
                <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-400/30">
                  PT Cipta Duta Wacana
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                PM & PIC ➔ Persiapan Project ➔ Procurement ➔ Time Logs & Foto ➔ BAST ke Admin ➔
                Kurva S (Complete & Untung/Rugi)
              </p>
            </div>
          </div>

          {/* Project Selector, Database Arsip & Export Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Tombol Database Arsip Proyek */}
            <button
              onClick={() => setIsArchiveModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Database className="w-4 h-4 text-emerald-400" />
              <span>Arsip Database ({projects.length})</span>
            </button>

            <div className="relative">
              <select
                value={activeProject.id}
                onChange={(e) => setActiveProjectId(e.target.value)}
                className="appearance-none bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold pl-3.5 pr-8 py-2 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer max-w-[270px] truncate"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.isArchived ? '[ARSIP] ' : ''}
                    {p.projectCode} — {p.projectName}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <button
              onClick={handleCreateNewProject}
              className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Project Baru
            </button>

            {/* Save Excel Rapi (.xls) */}
            <button
              onClick={() => exportFormattedExcel(activeProject, analytics)}
              title="Simpan Laporan Excel (.xls) Berformat Tabel Rapi"
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Save Excel</span>
            </button>

            {/* Save PDF / Cetak Laporan Resmi */}
            <button
              onClick={() => window.print()}
              title="Save PDF / Cetak Laporan Resmi A4"
              className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Save PDF</span>
            </button>

            <button
              onClick={handleResetDemo}
              title="Reset ke 3 project contoh PT Cipta Duta Wacana"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-amber-300 border border-slate-700 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Sequential Flow Container */}
      <main className="flex-1 max-w-[1460px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Top Floating Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-bold uppercase text-blue-600 block">
              PM = Penanggung Jawab
            </span>
            <span className="text-xs font-extrabold text-slate-900 truncate block mt-0.5 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              {activeProject.pmName}
            </span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-bold uppercase text-indigo-600 block">
              PIC = Personal In Charge
            </span>
            <span className="text-xs font-extrabold text-slate-900 truncate block mt-0.5 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              {activeProject.picName}
            </span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Nilai Project
            </span>
            <span className="text-xs font-mono font-extrabold text-indigo-700 block mt-0.5">
              {formatRupiah(analytics.projectValue)}
            </span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              Progress & Foto
            </span>
            <span className="text-xs font-mono font-extrabold text-emerald-700 flex items-center gap-1 mt-0.5">
              {analytics.isCompleted ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              )}
              {analytics.totalActualPct.toFixed(0)}% ({analytics.totalPhotosCount} Foto)
            </span>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">
              BAST & Invoice Admin
            </span>
            <span className="text-xs font-extrabold text-teal-800 truncate block mt-0.5">
              {activeProject.bastAndBilling?.paymentStatus || 'Proses BAST'}
            </span>
          </div>

          <div
            className={`p-3.5 rounded-xl border shadow-sm ${
              analytics.financialStatus === 'UNTUNG'
                ? 'bg-emerald-600 text-white border-emerald-700'
                : analytics.financialStatus === 'RUGI'
                ? 'bg-rose-600 text-white border-rose-700'
                : 'bg-slate-800 text-white border-slate-900'
            }`}
          >
            <span className="text-[10px] font-bold uppercase text-white/80 block">
              Status Akhir ({analytics.financialStatus})
            </span>
            <span className="text-xs font-mono font-extrabold block mt-0.5">
              {analytics.profitOrLossAmount >= 0 ? '+' : ''}
              {formatRupiah(analytics.profitOrLossAmount)}
            </span>
          </div>
        </div>

        {/* TAHAP 1, 2 & 3: IDENTITAS (PM & PIC), PERSIAPAN PROJECT & PROCUREMENT BARANG/JASA */}
        <Step1And2ProjectProcurement
          project={activeProject}
          analytics={analytics}
          onUpdateProject={handleUpdateProject}
        />

        {/* TAHAP 4 & 5: TIME LOGS + DOKUMENTASI FOTO & BAST KIRIM KE BAGIAN ADMIN UNTUK INVOICE */}
        <Step3TimeLogsAndCashFlow
          project={activeProject}
          analytics={analytics}
          onUpdateProject={handleUpdateProject}
        />

        {/* TAHAP 6: KURVA S & KESIMPULAN AKHIR (COMPLETE 100% & UNTUNG / RUGI) */}
        <Step4SCurveAndProfitLoss
          project={activeProject}
          analytics={analytics}
        />
      </main>

      {/* Modal Database Arsip Proyek Tanpa MySQL */}
      <ArchiveDatabaseModal
        isOpen={isArchiveModalOpen}
        onClose={() => setIsArchiveModalOpen(false)}
        projects={projects}
        activeProjectId={activeProject.id}
        dbStatus={dbStatus}
        onSelectProject={(id) => setActiveProjectId(id)}
        onToggleArchiveProject={handleToggleArchiveProject}
        onDeleteProject={handleDeleteProject}
        onImportDatabase={(imported) => {
          setProjects(imported);
          setActiveProjectId(imported[0]?.id || '');
        }}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 px-6 text-center text-xs text-slate-500 no-print">
        <div className="max-w-[1460px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong>PT Cipta Duta Wacana</strong> — Sistem Tracking Project Management, Persiapan
            Project, Procurement, Time Logs Dokumentasi, BAST Admin & Kurva S
          </span>
          <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5" />
            Database Lokal Aktif: {dbStatus.filePath} (Tersimpan Otomatis Tanpa MySQL)
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
