import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  Plus,
  FileSpreadsheet,
  Printer,
  Trash2,
  ChevronDown,
  CheckCircle2,
  Clock,
  UserCheck,
  ShieldCheck,
  Database,
  FolderPlus,
} from 'lucide-react';
import { Project } from './types';
import { INITIAL_PROJECTS, createEmptyProject } from './data/initialProjects';
import {
  calculateProjectAnalytics,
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
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState<string>('');
  const [isDbLoaded, setIsDbLoaded] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [dbStatus, setDbStatus] = useState<DatabaseSyncStatus>({
    engine: 'Embedded File JSON DB + IndexedDB (Tanpa MySQL)',
    filePath: 'database/projects_archive.json',
    lastSavedAt: null,
    isSyncedToDisk: true,
  });

  // Load dari Database Lokal saat aplikasi pertama kali dibuka
  useEffect(() => {
    let mounted = true;
    loadProjectsFromLocalDatabase(INITIAL_PROJECTS).then(({ projects: loaded, status }) => {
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
    () => projects.find((p) => p.id === activeProjectId) || projects[0] || null,
    [projects, activeProjectId]
  );

  const analytics = useMemo(
    () => (activeProject ? calculateProjectAnalytics(activeProject) : null),
    [activeProject]
  );

  const handleUpdateProject = (updated: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  // Buat Project Baru (Kosong tanpa data dummy)
  const handleCreateNewProject = () => {
    const newPrj = createEmptyProject();
    setProjects((prev) => [...prev, newPrj]);
    setActiveProjectId(newPrj.id);
  };

  const handleToggleArchiveProject = (id: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isArchived: !p.isArchived } : p))
    );
  };

  const handleDeleteProject = (id: string) => {
    const filtered = projects.filter((p) => p.id !== id);
    setProjects(filtered);
    if (activeProject?.id === id) {
      setActiveProjectId(filtered[0]?.id || '');
    }
  };

  const handleClearAllData = () => {
    if (projects.length === 0) return;
    const ok = window.confirm('Kosongkan seluruh data proyek yang tersimpan?');
    if (!ok) return;
    setProjects([]);
    setActiveProjectId('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* KOP SURAT RESMI SAAT CETAK / SAVE PDF */}
      {activeProject && (
        <div className="print-only p-4 mb-4 border-b-4 border-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">
                LAPORAN TRACKING PROJECT MANAGEMENT
              </h1>
              <p className="text-xs text-slate-600">
                Persiapan Project, Procurement, Time Logs, BAST Admin & Evaluasi Kurva S
              </p>
            </div>
            <div className="text-right text-xs font-mono">
              <div className="font-bold text-slate-900">
                Kode: {activeProject.projectCode || '-'}
              </div>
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
      )}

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
                  S-Curve System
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

            {projects.length > 0 && activeProject && (
              <div className="relative">
                <select
                  value={activeProject.id}
                  onChange={(e) => setActiveProjectId(e.target.value)}
                  className="appearance-none bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold pl-3.5 pr-8 py-2 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer max-w-[270px] truncate"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.isArchived ? '[ARSIP] ' : ''}
                      {p.projectCode || 'Baru'} — {p.projectName || '(Project Tanpa Nama)'}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            )}

            <button
              onClick={handleCreateNewProject}
              className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Project Baru
            </button>

            {activeProject && analytics && (
              <>
                <button
                  onClick={() => exportFormattedExcel(activeProject, analytics)}
                  title="Simpan Laporan Excel (.xls) Berformat Tabel Rapi"
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Save Excel</span>
                </button>

                <button
                  onClick={() => window.print()}
                  title="Save PDF / Cetak Laporan Resmi A4"
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Save PDF</span>
                </button>
              </>
            )}

            {projects.length > 0 && (
              <button
                onClick={handleClearAllData}
                title="Kosongkan seluruh data proyek"
                className="p-2 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 border border-slate-700 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Sequential Flow Container */}
      <main className="flex-1 max-w-[1460px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {!activeProject || !analytics ? (
          /* Tampilan Kosong Saat Belum Ada Data Proyek */
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center max-w-2xl mx-auto my-12 space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
              <FolderPlus className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold text-slate-900">
                Belum Ada Data Project
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                Database saat ini kosong. Klik tombol di bawah untuk membuat project baru dan mulai
                mengisi data PM, PIC, Persiapan Project, Procurement, Time Logs, BAST, serta Kurva S.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={handleCreateNewProject}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm transition flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Buat Project Baru
              </button>
              <button
                onClick={() => setIsArchiveModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition flex items-center gap-2"
              >
                <Database className="w-4 h-4" />
                Buka / Restore Arsip Database
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Top Floating Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-bold uppercase text-blue-600 block">
                  PM = Penanggung Jawab
                </span>
                <span className="text-xs font-extrabold text-slate-900 truncate block mt-0.5 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  {activeProject.pmName || '-'}
                </span>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-bold uppercase text-indigo-600 block">
                  PIC = Personal In Charge
                </span>
                <span className="text-xs font-extrabold text-slate-900 truncate block mt-0.5 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  {activeProject.picName || '-'}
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
                  {activeProject.bastAndBilling?.paymentStatus || 'Draft / Persiapan BAST'}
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
          </>
        )}
      </main>

      {/* Modal Database Arsip Proyek Tanpa MySQL */}
      <ArchiveDatabaseModal
        isOpen={isArchiveModalOpen}
        onClose={() => setIsArchiveModalOpen(false)}
        projects={projects}
        activeProjectId={activeProject?.id || ''}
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
            <strong>Sistem Tracking Project Management</strong> — Persiapan Project, Procurement,
            Time Logs Dokumentasi, BAST Admin & Kurva S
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
