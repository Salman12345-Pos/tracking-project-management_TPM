import React, { useState } from 'react';
import {
  CheckCircle2,
  Plus,
  Trash2,
  TrendingUp,
  Wand2,
  Camera,
  X,
  Send,
  FileCheck2,
  Receipt,
} from 'lucide-react';
import {
  BASTAndAdminBilling,
  Project,
  CostCalculationMode,
  ProjectSummaryAnalytics,
  TimeLogEntry,
  TimeLogPhoto,
} from '../types';
import { formatPercent, formatRupiah, round2 } from '../utils/scurveCalculations';

interface Step3Props {
  project: Project;
  analytics: ProjectSummaryAnalytics;
  onUpdateProject: (updated: Project) => void;
}

export const Step3TimeLogsAndCashFlow: React.FC<Step3Props> = ({
  project,
  analytics,
  onUpdateProject,
}) => {
  const [periodLabel, setPeriodLabel] = useState(`Minggu ${project.timeLogs.length + 1}`);
  const [dateRange, setDateRange] = useState('');
  const [activity, setActivity] = useState('');
  const [plannedProgress, setPlannedProgress] = useState<string>('');
  const [actualProgress, setActualProgress] = useState<string>('');
  const [cashOutCost, setCashOutCost] = useState<string>('');
  const [costDescription, setCostDescription] = useState('');

  const [previewPhoto, setPreviewPhoto] = useState<{
    photo: TimeLogPhoto;
    periodLabel: string;
    activity: string;
  } | null>(null);

  const [newDocItem, setNewDocItem] = useState('');

  const handleAddTimeLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity.trim()) return;

    const newEntry: TimeLogEntry = {
      id: `tl-${Date.now()}`,
      periodLabel: periodLabel.trim() || `Minggu ${project.timeLogs.length + 1}`,
      dateRange: dateRange.trim() || '-',
      activity: activity.trim(),
      plannedProgress: Math.max(0, Number(plannedProgress) || 0),
      actualProgress: Math.max(0, Number(actualProgress) || 0),
      cashOutCost: Math.max(0, Number(cashOutCost) || 0),
      costDescription: costDescription.trim() || '',
      status: Number(actualProgress) > 0 ? 'Selesai' : 'Belum Mulai',
      photos: [],
    };

    const nextLogs = [...project.timeLogs, newEntry];
    onUpdateProject({
      ...project,
      timeLogs: nextLogs,
      updatedAt: new Date().toISOString(),
    });

    setPeriodLabel(`Minggu ${nextLogs.length + 1}`);
    setDateRange('');
    setActivity('');
    setPlannedProgress('');
    setActualProgress('');
    setCashOutCost('');
    setCostDescription('');
  };

  const handleUpdateTimeLog = (id: string, field: keyof TimeLogEntry, value: any) => {
    const updatedLogs = project.timeLogs.map((log) => {
      if (log.id !== id) return log;
      return {
        ...log,
        [field]: value,
      };
    });
    onUpdateProject({
      ...project,
      timeLogs: updatedLogs,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDeleteTimeLog = (id: string) => {
    onUpdateProject({
      ...project,
      timeLogs: project.timeLogs.filter((t) => t.id !== id),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleUploadPhotoForTimeLog = (
    timeLogId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxW = 900;
          const scale = img.width > maxW ? maxW / img.width : 1;
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);

            const newPhoto: TimeLogPhoto = {
              id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              title: file.name.replace(/\.[^/.]+$/, ''),
              dataUrl: compressedDataUrl,
              uploadedAt: new Date().toISOString().slice(0, 10),
            };

            const updatedLogs = project.timeLogs.map((log) => {
              if (log.id !== timeLogId) return log;
              return {
                ...log,
                photos: [...(log.photos || []), newPhoto],
              };
            });

            onUpdateProject({
              ...project,
              timeLogs: updatedLogs,
              updatedAt: new Date().toISOString(),
            });
          }
        };
        img.src = String(ev.target?.result || '');
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const handleDeletePhoto = (timeLogId: string, photoId: string) => {
    const updatedLogs = project.timeLogs.map((log) => {
      if (log.id !== timeLogId) return log;
      return {
        ...log,
        photos: (log.photos || []).filter((p) => p.id !== photoId),
      };
    });
    onUpdateProject({
      ...project,
      timeLogs: updatedLogs,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleUpdatePhotoTitle = (timeLogId: string, photoId: string, newTitle: string) => {
    const updatedLogs = project.timeLogs.map((log) => {
      if (log.id !== timeLogId) return log;
      return {
        ...log,
        photos: (log.photos || []).map((p) =>
          p.id === photoId ? { ...p, title: newTitle } : p
        ),
      };
    });
    onUpdateProject({
      ...project,
      timeLogs: updatedLogs,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleCompleteTo100Percent = () => {
    if (project.timeLogs.length === 0) return;
    let running = 0;
    const n = project.timeLogs.length;
    const updated = project.timeLogs.map((log, idx) => {
      if (idx === n - 1) {
        const rem = round2(Math.max(0, 100 - running));
        return { ...log, actualProgress: rem, status: 'Selesai' as const };
      }
      const val = log.actualProgress > 0 ? log.actualProgress : log.plannedProgress;
      const capped = round2(Math.min(val, Math.max(0, 100 - running)));
      running = round2(running + capped);
      return { ...log, actualProgress: capped, status: 'Selesai' as const };
    });
    onUpdateProject({
      ...project,
      timeLogs: updated,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSyncCashFlowFromProcurement = () => {
    if (project.timeLogs.length === 0 || analytics.totalProcurement <= 0) return;
    const totalProc = analytics.totalProcurement;
    const sumPlan =
      project.timeLogs.reduce((s, l) => s + (Number(l.plannedProgress) || 0), 0) || 100;
    let allocated = 0;
    const updated = project.timeLogs.map((log, idx) => {
      if (idx === project.timeLogs.length - 1) {
        return {
          ...log,
          cashOutCost: Math.max(0, totalProc - allocated),
        };
      }
      const share = Math.round(((Number(log.plannedProgress) || 0) / sumPlan) * totalProc);
      allocated += share;
      return {
        ...log,
        cashOutCost: share,
      };
    });
    onUpdateProject({
      ...project,
      timeLogs: updated,
      updatedAt: new Date().toISOString(),
    });
  };

  const bast: BASTAndAdminBilling = project.bastAndBilling || {
    bastNumber: '',
    bastDate: '',
    bastClientSigner: '',
    sentToAdminStatus: 'Belum Dikirim ke Admin',
    sentToAdminDate: '',
    adminPicName: '',
    invoiceNumber: '',
    invoiceDate: '',
    invoiceAmount: 0,
    taxInvoiceNumber: '',
    includedDocuments: [],
    paymentStatus: 'Draft / Persiapan BAST',
    adminNotes: '',
  };

  const handleUpdateBast = (field: keyof BASTAndAdminBilling, value: any) => {
    onUpdateProject({
      ...project,
      bastAndBilling: {
        ...bast,
        [field]: value,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSendBastToAdmin = () => {
    onUpdateProject({
      ...project,
      bastAndBilling: {
        ...bast,
        sentToAdminStatus: 'Sudah Dikirim ke Bagian Admin',
        sentToAdminDate: new Date().toISOString().slice(0, 10),
        adminPicName: bast.adminPicName || project.adminName || '',
        paymentStatus:
          bast.paymentStatus === 'Draft / Persiapan BAST'
            ? 'Menunggu Verifikasi Admin'
            : bast.paymentStatus,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddIncludedDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocItem.trim()) return;
    handleUpdateBast('includedDocuments', [
      ...(bast.includedDocuments || []),
      newDocItem.trim(),
    ]);
    setNewDocItem('');
  };

  const handleRemoveIncludedDoc = (idx: number) => {
    handleUpdateBast(
      'includedDocuments',
      (bast.includedDocuments || []).filter((_, i) => i !== idx)
    );
  };

  return (
    <div className="space-y-6">
      {/* TAHAP 4: TIME LOGS / TIMELINE PENGERJAAN, PROGRESS (%), CASH FLOW & DOKUMENTASI GAMBAR */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-emerald-950 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-sm flex items-center justify-center shadow">
              4
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                Time Logs / Timeline Pengerjaan, Progress (%), Cash Flow & Dokumentasi Gambar
              </h2>
              <p className="text-xs text-slate-300">
                Catat timeline pengerjaan, progress berjalan menuju 100% completion, biaya keluar,
                serta lampirkan foto/gambar dokumentasi setiap tahapan
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSyncCashFlowFromProcurement}
              disabled={project.timeLogs.length === 0 || analytics.totalProcurement <= 0}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-amber-300 border border-slate-700 text-xs font-semibold transition flex items-center gap-1.5"
            >
              <Wand2 className="w-3.5 h-3.5" />
              Bagi Cash Flow dari Total Procurement
            </button>

            {!analytics.isCompleted && project.timeLogs.length > 0 && (
              <button
                type="button"
                onClick={handleCompleteTo100Percent}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Genapkan Progress Completion 100%
              </button>
            )}
          </div>
        </div>

        {/* Bar Indikator Progress Berjalan menuju 100% Completion */}
        <div className="p-6 bg-slate-50/70 border-b border-slate-200 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-7 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  Status Progress Project Berjalan (Target Completion: 100%)
                </span>
                <span
                  className={`font-mono font-extrabold text-sm px-2.5 py-0.5 rounded-full ${
                    analytics.isCompleted
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {analytics.totalActualPct.toFixed(1)}% / 100%{' '}
                  {analytics.isCompleted ? '(PROJECT COMPLETED)' : '(SEDANG BERJALAN)'}
                </span>
              </div>

              <div className="w-full h-4 bg-slate-200 rounded-full overflow-hidden p-0.5 relative">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    analytics.isCompleted
                      ? 'bg-gradient-to-r from-indigo-600 to-emerald-500'
                      : 'bg-indigo-600'
                  }`}
                  style={{ width: `${Math.min(100, analytics.totalActualPct)}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500">
                <span>
                  Total Rencana Timeline: <strong>{analytics.totalPlannedPct.toFixed(1)}%</strong>
                </span>
                <span>
                  Progress Terealisasi:{' '}
                  <strong className="text-emerald-700">{analytics.totalActualPct.toFixed(1)}%</strong>
                </span>
                <span>
                  Total Dokumentasi Foto:{' '}
                  <strong className="text-indigo-700">{analytics.totalPhotosCount} Gambar</strong>
                </span>
              </div>
            </div>

            {/* Ringkasan Cash Flow Keluar sepanjang Time Logs */}
            <div className="lg:col-span-5 bg-white p-4 rounded-xl border border-slate-200 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600">
                  Total Cost / Cash Flow Keluar:
                </span>
                <span className="font-mono font-extrabold text-base text-rose-600">
                  {formatRupiah(analytics.totalActualCost)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Mode Perhitungan Biaya:</span>
                <select
                  value={project.costMode}
                  onChange={(e) =>
                    onUpdateProject({
                      ...project,
                      costMode: e.target.value as CostCalculationMode,
                      updatedAt: new Date().toISOString(),
                    })
                  }
                  className="px-2 py-1 rounded border border-slate-300 bg-slate-50 text-[11px] font-semibold text-slate-800"
                >
                  <option value="cashflow_includes_procurement">
                    Cash Flow Time Logs Sudah Termasuk Procurement
                  </option>
                  <option value="separate_procurement_and_cashflow">
                    Total Biaya = Procurement + Cash Flow Time Logs
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Form Tambah Time Log Baru */}
        <div className="p-6 space-y-5">
          <form
            onSubmit={handleAddTimeLog}
            className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Minggu / Tahap
              </label>
              <input
                type="text"
                required
                value={periodLabel}
                onChange={(e) => setPeriodLabel(e.target.value)}
                placeholder="Minggu 1"
                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Rentang Tanggal
              </label>
              <input
                type="text"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                placeholder="Tgl mulai - selesai"
                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Aktivitas Pengerjaan Project <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                placeholder="Deskripsi pekerjaan pada periode ini..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-[11px] font-bold text-indigo-800 mb-1">
                Rencana (%)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={plannedProgress}
                onChange={(e) => setPlannedProgress(e.target.value)}
                placeholder="0"
                className="w-full px-2 py-2 rounded-lg border border-indigo-300 bg-white text-xs font-mono text-center font-bold"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-[11px] font-bold text-emerald-800 mb-1">
                Progress (%)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={actualProgress}
                onChange={(e) => setActualProgress(e.target.value)}
                placeholder="0"
                className="w-full px-2 py-2 rounded-lg border border-emerald-300 bg-white text-xs font-mono text-center font-bold text-emerald-800"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-rose-800 mb-1">
                Cost / Cash Flow Keluar (Rp)
              </label>
              <input
                type="number"
                step="1000000"
                min="0"
                value={cashOutCost}
                onChange={(e) => setCashOutCost(e.target.value)}
                placeholder="Rp 0"
                className="w-full px-2.5 py-2 rounded-lg border border-rose-300 bg-white text-xs font-mono"
              />
            </div>

            <div className="sm:col-span-1">
              <button
                type="submit"
                className="w-full py-2 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Tambah
              </button>
            </div>
          </form>

          {/* Tabel Time Logs, Progress Berjalan (%), Cash Flow Keluar (Rp) & Dokumentasi Gambar */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-800 text-white font-bold">
                  <th className="py-3 px-2 text-center w-24 border-r border-slate-700">
                    Time Log
                  </th>
                  <th className="py-3 px-2 text-left w-32 border-r border-slate-700">
                    Tanggal
                  </th>
                  <th className="py-3 px-3 text-left min-w-[210px] border-r border-slate-700">
                    Aktivitas Pengerjaan Project
                  </th>
                  <th className="py-3 px-2 text-center w-20 border-r border-slate-700 bg-indigo-950">
                    Rencana (%)
                  </th>
                  <th className="py-3 px-2 text-center w-24 border-r border-slate-700 bg-emerald-950">
                    Progress (%)
                  </th>
                  <th className="py-3 px-2 text-center w-24 border-r border-slate-700 bg-emerald-900">
                    Kumulatif (%)
                  </th>
                  <th className="py-3 px-2.5 text-right min-w-[140px] border-r border-slate-700 bg-rose-950">
                    Cost Keluar (Rp)
                  </th>
                  <th className="py-3 px-2.5 text-right min-w-[140px] border-r border-slate-700 bg-slate-900">
                    Kumulatif Cost (Rp)
                  </th>
                  <th className="py-3 px-3 text-left min-w-[240px] border-r border-slate-700 bg-indigo-900">
                    Daftar Gambar / Dokumentasi Progress
                  </th>
                  <th className="py-3 px-2 text-center w-12">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {project.timeLogs.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-slate-400">
                      Belum ada data Time Logs. Silakan tambahkan tahapan timeline pengerjaan pada
                      form di atas.
                    </td>
                  </tr>
                ) : (
                  project.timeLogs.map((log, idx) => {
                    const computed = analytics.curvePoints[idx];
                    const photos = log.photos || [];
                    return (
                      <tr key={log.id} className="hover:bg-slate-50/90 align-top">
                        <td className="p-1.5 border-r border-slate-200">
                          <input
                            type="text"
                            value={log.periodLabel}
                            onChange={(e) =>
                              handleUpdateTimeLog(log.id, 'periodLabel', e.target.value)
                            }
                            className="w-full px-2 py-1 text-center font-mono font-bold text-indigo-700 rounded border border-transparent hover:border-slate-300 focus:border-indigo-500 bg-transparent"
                          />
                        </td>
                        <td className="p-1.5 border-r border-slate-200">
                          <input
                            type="text"
                            value={log.dateRange}
                            onChange={(e) =>
                              handleUpdateTimeLog(log.id, 'dateRange', e.target.value)
                            }
                            className="w-full px-2 py-1 text-slate-600 rounded border border-transparent hover:border-slate-300 focus:border-indigo-500 bg-transparent text-[11px]"
                          />
                        </td>
                        <td className="p-1.5 border-r border-slate-200 space-y-1">
                          <input
                            type="text"
                            value={log.activity}
                            onChange={(e) =>
                              handleUpdateTimeLog(log.id, 'activity', e.target.value)
                            }
                            className="w-full px-2 py-1 font-semibold text-slate-900 rounded border border-transparent hover:border-slate-300 focus:border-indigo-500 bg-transparent"
                          />
                          <input
                            type="text"
                            value={log.costDescription}
                            onChange={(e) =>
                              handleUpdateTimeLog(log.id, 'costDescription', e.target.value)
                            }
                            placeholder="Catatan pengeluaran kas..."
                            className="w-full px-2 py-0.5 text-slate-500 rounded border border-transparent hover:border-slate-200 bg-transparent text-[10px]"
                          />
                        </td>
                        <td className="p-1.5 border-r border-slate-200 bg-indigo-50/30">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            max="100"
                            value={log.plannedProgress}
                            onChange={(e) =>
                              handleUpdateTimeLog(
                                log.id,
                                'plannedProgress',
                                Math.max(0, Number(e.target.value) || 0)
                              )
                            }
                            className="w-full px-2 py-1 text-center font-mono font-semibold text-indigo-800 rounded border border-indigo-200 bg-white"
                          />
                        </td>
                        <td className="p-1.5 border-r border-slate-200 bg-emerald-50/40">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            max="100"
                            value={log.actualProgress}
                            onChange={(e) =>
                              handleUpdateTimeLog(
                                log.id,
                                'actualProgress',
                                Math.max(0, Number(e.target.value) || 0)
                              )
                            }
                            className="w-full px-2 py-1 text-center font-mono font-extrabold text-emerald-800 rounded border border-emerald-300 bg-white focus:ring-2 focus:ring-emerald-500"
                          />
                        </td>
                        <td className="py-2.5 px-2 text-center font-mono font-extrabold border-r border-slate-200 bg-emerald-50/80">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] ${
                              (computed?.actualCum ?? 0) >= 100
                                ? 'bg-emerald-600 text-white'
                                : 'text-emerald-900'
                            }`}
                          >
                            {formatPercent(computed?.actualCum ?? 0, 1)}
                          </span>
                        </td>
                        <td className="p-1.5 border-r border-slate-200 bg-rose-50/30">
                          <input
                            type="number"
                            step="1000000"
                            min="0"
                            value={log.cashOutCost}
                            onChange={(e) =>
                              handleUpdateTimeLog(
                                log.id,
                                'cashOutCost',
                                Math.max(0, Number(e.target.value) || 0)
                              )
                            }
                            className="w-full px-2 py-1 text-right font-mono font-bold text-rose-800 rounded border border-rose-200 bg-white focus:ring-2 focus:ring-rose-500"
                          />
                        </td>
                        <td className="py-2.5 px-2.5 text-right font-mono font-bold text-slate-800 border-r border-slate-200 bg-slate-50">
                          {formatRupiah(computed?.cashOutCum ?? 0)}
                        </td>

                        {/* KOLOM DAFTAR GAMBAR / DOKUMENTASI PROGRESS */}
                        <td className="p-2 border-r border-slate-200 bg-indigo-50/20">
                          <div className="space-y-2">
                            {photos.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {photos.map((ph) => (
                                  <div
                                    key={ph.id}
                                    className="group relative w-20 rounded-lg overflow-hidden border border-slate-300 bg-white shadow-sm"
                                  >
                                    <img
                                      src={ph.dataUrl}
                                      alt={ph.title}
                                      onClick={() =>
                                        setPreviewPhoto({
                                          photo: ph,
                                          periodLabel: log.periodLabel,
                                          activity: log.activity,
                                        })
                                      }
                                      className="w-20 h-12 object-cover cursor-pointer hover:opacity-90 transition"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleDeletePhoto(log.id, ph.id)}
                                      title="Hapus foto dokumentasi"
                                      className="absolute top-0.5 right-0.5 bg-rose-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition"
                                    >
                                      <X className="w-2.5 h-2.5" />
                                    </button>
                                    <input
                                      type="text"
                                      value={ph.title}
                                      onChange={(e) =>
                                        handleUpdatePhotoTitle(log.id, ph.id, e.target.value)
                                      }
                                      className="w-full px-1 py-0.5 text-[9px] text-slate-700 truncate border-t border-slate-200 focus:outline-none"
                                    />
                                  </div>
                                ))}
                              </div>
                            )}

                            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold text-[11px] cursor-pointer shadow-sm transition">
                              <Camera className="w-3.5 h-3.5" />
                              <span>+ Upload Foto ({photos.length})</span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(e) => handleUploadPhotoForTimeLog(log.id, e)}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </td>

                        <td className="py-2.5 px-2 text-center">
                          <button
                            onClick={() => handleDeleteTimeLog(log.id)}
                            title="Hapus baris time log"
                            className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                          >
                            <Trash2 className="w-4 h-4 inline" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              <tfoot className="bg-slate-900 text-white font-mono text-xs">
                <tr>
                  <td
                    colSpan={3}
                    className="py-3 px-4 font-sans font-bold text-right border-r border-slate-700"
                  >
                    TOTAL AKUMULASI TIME LOGS:
                  </td>
                  <td className="py-3 px-2 text-center font-bold text-indigo-300 border-r border-slate-700">
                    {analytics.totalPlannedPct.toFixed(1)}%
                  </td>
                  <td className="py-3 px-2 text-center font-extrabold text-emerald-400 border-r border-slate-700">
                    {analytics.totalActualPct.toFixed(1)}%
                  </td>
                  <td className="py-3 px-2 text-center font-extrabold text-emerald-300 border-r border-slate-700">
                    {analytics.isCompleted
                      ? '100% COMPLETE'
                      : `${analytics.totalActualPct.toFixed(1)}%`}
                  </td>
                  <td className="py-3 px-2.5 text-right font-extrabold text-rose-400 border-r border-slate-700">
                    {formatRupiah(analytics.totalTimeLogCashOut)}
                  </td>
                  <td className="py-3 px-2.5 text-right font-extrabold text-amber-300 border-r border-slate-700">
                    {formatRupiah(analytics.totalActualCost)}
                  </td>
                  <td colSpan={2} className="py-3 px-3 font-sans text-[11px] text-slate-300">
                    {analytics.totalPhotosCount} Foto Dokumentasi Tersimpan
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      {/* TAHAP 5: SETELAH BAST (100%) ➔ KIRIM KE BAGIAN ADMIN UNTUK INVOICE / PENAGIHAN DAN LAINNYA */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-teal-400 text-slate-950 font-extrabold text-sm flex items-center justify-center shadow">
              5
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                Setelah BAST (100%) ➔ Kirim ke Bagian Admin untuk Invoice / Penagihan & Lainnya
              </h2>
              <p className="text-xs text-teal-200">
                Setelah pekerjaan selesai dan BAST ditandatangani, dokumen dikirim ke Bagian Admin (
                {project.adminName || '-'}) untuk penerbitan Invoice, Faktur Pajak & Penagihan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSendBastToAdmin}
            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs shadow transition flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            Kirim Berkas BAST ke Bagian Admin Sekarang
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          {/* Kolom Kiri: Data BAST & Status Kirim ke Admin */}
          <div className="lg:col-span-5 p-4 rounded-xl bg-teal-50/50 border border-teal-200 space-y-3.5">
            <div className="flex items-center justify-between border-b border-teal-200/80 pb-2">
              <span className="font-extrabold text-teal-950 uppercase tracking-wider flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-teal-700" />
                A. Berita Acara Serah Terima (BAST)
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  bast.sentToAdminStatus === 'Penagihan Selesai (Lunas)' ||
                  bast.sentToAdminStatus === 'Sudah Dikirim ke Bagian Admin'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-200 text-amber-900'
                }`}
              >
                {bast.sentToAdminStatus}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nomor BAST</label>
                <input
                  type="text"
                  value={bast.bastNumber}
                  onChange={(e) => handleUpdateBast('bastNumber', e.target.value)}
                  placeholder="Nomor BAST..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tanggal BAST</label>
                <input
                  type="date"
                  value={bast.bastDate}
                  onChange={(e) => handleUpdateBast('bastDate', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Pejabat Klien Penandatangan BAST
              </label>
              <input
                type="text"
                value={bast.bastClientSigner}
                onChange={(e) => handleUpdateBast('bastClientSigner', e.target.value)}
                placeholder="Nama perwakilan klien..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Status Penyerahan ke Admin
                </label>
                <select
                  value={bast.sentToAdminStatus}
                  onChange={(e) => handleUpdateBast('sentToAdminStatus', e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-teal-300 bg-white font-bold text-teal-900"
                >
                  <option value="Belum Dikirim ke Admin">Belum Dikirim ke Admin</option>
                  <option value="Sudah Dikirim ke Bagian Admin">
                    Sudah Dikirim ke Bagian Admin
                  </option>
                  <option value="Invoice Diproses Admin">Invoice Diproses Admin</option>
                  <option value="Penagihan Selesai (Lunas)">Penagihan Selesai (Lunas)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Bagian Admin Penerima
                </label>
                <input
                  type="text"
                  value={bast.adminPicName}
                  onChange={(e) => handleUpdateBast('adminPicName', e.target.value)}
                  placeholder="Nama staf admin..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Proses Invoice, Faktur Pajak & Penagihan oleh Bagian Admin */}
          <div className="lg:col-span-7 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
              <span className="font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-indigo-600" />
                B. Proses Invoice, Penagihan & Dokumen Lainnya (Oleh Bagian Admin)
              </span>
              <select
                value={bast.paymentStatus}
                onChange={(e) => handleUpdateBast('paymentStatus', e.target.value)}
                className={`px-3 py-1 rounded-full font-extrabold text-xs border ${
                  bast.paymentStatus === 'Lunas 100% (Paid)'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : bast.paymentStatus === 'Invoice Terkirim ke Klien'
                    ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                    : 'bg-amber-100 text-amber-800 border-amber-300'
                }`}
              >
                <option value="Draft / Persiapan BAST">Draft / Persiapan BAST</option>
                <option value="Menunggu Verifikasi Admin">Menunggu Verifikasi Admin</option>
                <option value="Invoice Terkirim ke Klien">Invoice Terkirim ke Klien</option>
                <option value="Lunas 100% (Paid)">Lunas 100% (Paid)</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nomor Invoice</label>
                <input
                  type="text"
                  value={bast.invoiceNumber}
                  onChange={(e) => handleUpdateBast('invoiceNumber', e.target.value)}
                  placeholder="Nomor invoice..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono font-bold text-indigo-800"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Nomor Faktur Pajak / Kwitansi
                </label>
                <input
                  type="text"
                  value={bast.taxInvoiceNumber}
                  onChange={(e) => handleUpdateBast('taxInvoiceNumber', e.target.value)}
                  placeholder="Nomor faktur pajak..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Nominal Penagihan Invoice (Rp)
                </label>
                <input
                  type="number"
                  step="1000000"
                  value={bast.invoiceAmount || ''}
                  onChange={(e) =>
                    handleUpdateBast('invoiceAmount', Math.max(0, Number(e.target.value) || 0))
                  }
                  placeholder="0"
                  className="w-full px-3 py-2 rounded-lg border border-emerald-300 bg-white font-mono font-extrabold text-emerald-800"
                />
              </div>
            </div>

            {/* Daftar Lampiran Dokumen Penagihan Admin */}
            <div className="space-y-2">
              <label className="block font-bold text-slate-700">
                Daftar Berkas Lampiran Penagihan Admin (BAST, Invoice, Faktur Pajak & Lainnya):
              </label>
              <div className="flex flex-wrap gap-2">
                {(bast.includedDocuments || []).length === 0 ? (
                  <span className="text-slate-400 italic">Belum ada lampiran dokumen.</span>
                ) : (
                  (bast.includedDocuments || []).map((docName, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-800 font-semibold shadow-sm"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      {docName}
                      <button
                        type="button"
                        onClick={() => handleRemoveIncludedDoc(i)}
                        className="text-slate-400 hover:text-rose-600 ml-1"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>
              <form onSubmit={handleAddIncludedDoc} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newDocItem}
                  onChange={(e) => setNewDocItem(e.target.value)}
                  placeholder="Tambah dokumen penagihan (misal: BAST, Invoice, Faktur Pajak)..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold"
                >
                  + Tambah Berkas
                </button>
              </form>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Catatan Bagian Admin & Status Pembayaran
              </label>
              <input
                type="text"
                value={bast.adminNotes}
                onChange={(e) => handleUpdateBast('adminNotes', e.target.value)}
                placeholder="Catatan verifikasi berkas & jadwal pencairan pembayaran invoice..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modal Preview Gambar Dokumentasi (Lightbox) */}
      {previewPhoto && (
        <div
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <span className="text-xs font-mono text-emerald-400 font-bold">
                  {previewPhoto.periodLabel}
                </span>
                <h4 className="font-bold text-sm">{previewPhoto.photo.title}</h4>
              </div>
              <button
                onClick={() => setPreviewPhoto(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-slate-950 flex items-center justify-center">
              <img
                src={previewPhoto.photo.dataUrl}
                alt={previewPhoto.photo.title}
                className="max-h-[440px] w-auto rounded-lg object-contain"
              />
            </div>
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <span>Tahapan: {previewPhoto.activity}</span>
              <span>Tanggal Upload: {previewPhoto.photo.uploadedAt}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
