import React, { useState } from 'react';
import {
  Database,
  Archive,
  FolderOpen,
  Download,
  Upload,
  Search,
  X,
  HardDrive,
  Trash2,
} from 'lucide-react';
import { Project } from '../types';
import { calculateProjectAnalytics, formatRupiah } from '../utils/scurveCalculations';
import { DatabaseSyncStatus } from '../utils/localArchiveDb';

interface ArchiveDatabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  activeProjectId: string;
  dbStatus: DatabaseSyncStatus;
  onSelectProject: (id: string) => void;
  onToggleArchiveProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onImportDatabase: (imported: Project[]) => void;
}

export const ArchiveDatabaseModal: React.FC<ArchiveDatabaseModalProps> = ({
  isOpen,
  onClose,
  projects,
  activeProjectId,
  dbStatus,
  onSelectProject,
  onToggleArchiveProject,
  onDeleteProject,
  onImportDatabase,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'active' | 'archived'>('all');

  if (!isOpen) return null;

  const filteredProjects = projects.filter((p) => {
    const matchTab =
      filterTab === 'all' ? true : filterTab === 'archived' ? !!p.isArchived : !p.isArchived;
    const q = searchTerm.toLowerCase();
    const matchSearch =
      !q ||
      p.projectName.toLowerCase().includes(q) ||
      p.projectCode.toLowerCase().includes(q) ||
      (p.pmName || '').toLowerCase().includes(q) ||
      (p.picName || '').toLowerCase().includes(q) ||
      (p.clientName || '').toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  const handleExportDbFile = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      databaseEngine: 'Local Embedded JSON + IndexedDB Archive',
      projects,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Database_Arsip_Proyek.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportDbFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        const list = Array.isArray(parsed) ? parsed : parsed.projects;
        if (Array.isArray(list)) {
          onImportDatabase(list);
        } else {
          alert('File database tidak berisi daftar proyek yang valid.');
        }
      } catch (err) {
        alert('Gagal membaca file database JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header Modal Database */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base flex items-center gap-2">
                Database Arsip Proyek
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold">
                  Tanpa MySQL (Embedded Local DB)
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Seluruh proyek otomatis tersimpan di file database lokal komputer & IndexedDB tanpa
                memerlukan server database eksternal
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info Status Sinkronisasi Database Lokal */}
        <div className="px-6 py-3 bg-indigo-950 text-indigo-100 border-b border-indigo-900 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-emerald-400" />
            <span>Engine Database:</span>
            <strong className="text-white">{dbStatus.engine}</strong>
            <span className="text-indigo-400">•</span>
            <span>Lokasi File:</span>
            <code className="px-2 py-0.5 rounded bg-slate-900 text-emerald-300 font-mono text-[11px]">
              {dbStatus.filePath}
            </code>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportDbFile}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              Backup File Database (.json)
            </button>
            <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold flex items-center gap-1.5 cursor-pointer border border-slate-700 transition">
              <Upload className="w-3.5 h-3.5" />
              Restore Database
              <input
                type="file"
                accept=".json"
                onChange={handleImportDbFile}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="inline-flex rounded-xl bg-slate-200/80 p-1">
            <button
              onClick={() => setFilterTab('all')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                filterTab === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Semua Proyek ({projects.length})
            </button>
            <button
              onClick={() => setFilterTab('active')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                filterTab === 'active' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              Proyek Aktif ({projects.filter((p) => !p.isArchived).length})
            </button>
            <button
              onClick={() => setFilterTab('archived')}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                filterTab === 'archived' ? 'bg-white text-amber-800 shadow-sm' : 'text-slate-600'
              }`}
            >
              Arsip Selesai ({projects.filter((p) => p.isArchived).length})
            </button>
          </div>

          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama project, kode, PM, PIC, klien..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Tabel Daftar Arsip Proyek */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-800 text-white font-bold">
                  <th className="py-3 px-3 text-left border-r border-slate-700">Kode & Project</th>
                  <th className="py-3 px-3 text-left border-r border-slate-700">
                    PM & PIC Project
                  </th>
                  <th className="py-3 px-3 text-right border-r border-slate-700">Nilai Project</th>
                  <th className="py-3 px-3 text-center border-r border-slate-700">Progress</th>
                  <th className="py-3 px-3 text-right border-r border-slate-700">
                    Untung / Rugi
                  </th>
                  <th className="py-3 px-3 text-center border-r border-slate-700">
                    Status Arsip
                  </th>
                  <th className="py-3 px-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredProjects.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400">
                      Belum ada data proyek tersimpan di database arsip.
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map((p) => {
                    const st = calculateProjectAnalytics(p);
                    const isCurrent = p.id === activeProjectId;
                    return (
                      <tr
                        key={p.id}
                        className={`hover:bg-slate-50 ${
                          isCurrent ? 'bg-indigo-50/40' : ''
                        }`}
                      >
                        <td className="py-3 px-3 border-r border-slate-200">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px] font-bold">
                              {p.projectCode || 'TANPA KODE'}
                            </span>
                            {isCurrent && (
                              <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                                Sedang Dibuka
                              </span>
                            )}
                          </div>
                          <div className="font-bold text-slate-900 mt-1">
                            {p.projectName || '(Project Tanpa Nama)'}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Klien: {p.clientName || '-'}
                          </div>
                        </td>

                        <td className="py-3 px-3 border-r border-slate-200 space-y-0.5">
                          <div>
                            <span className="text-slate-400">PM: </span>
                            <strong className="text-blue-800">{p.pmName || '-'}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400">PIC: </span>
                            <strong className="text-indigo-800">{p.picName || '-'}</strong>
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Admin: {p.adminName || '-'}
                          </div>
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 border-r border-slate-200">
                          {formatRupiah(st.projectValue)}
                        </td>

                        <td className="py-3 px-3 text-center border-r border-slate-200">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-[11px] ${
                              st.isCompleted
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {st.totalActualPct.toFixed(0)}%
                          </span>
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-extrabold border-r border-slate-200">
                          <span
                            className={
                              st.financialStatus === 'UNTUNG'
                                ? 'text-emerald-700'
                                : st.financialStatus === 'RUGI'
                                ? 'text-rose-700'
                                : 'text-slate-700'
                            }
                          >
                            {st.financialStatus}: {st.profitOrLossAmount >= 0 ? '+' : ''}
                            {formatRupiah(st.profitOrLossAmount, true)}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-center border-r border-slate-200">
                          <button
                            onClick={() => onToggleArchiveProject(p.id)}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] inline-flex items-center gap-1 ${
                              p.isArchived
                                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            }`}
                          >
                            <Archive className="w-3 h-3" />
                            {p.isArchived ? 'Diarsipkan' : 'Proyek Aktif'}
                          </button>
                        </td>

                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                onSelectProject(p.id);
                                onClose();
                              }}
                              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] flex items-center gap-1"
                            >
                              <FolderOpen className="w-3.5 h-3.5" />
                              Buka
                            </button>
                            <button
                              onClick={() => onDeleteProject(p.id)}
                              title="Hapus proyek"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
