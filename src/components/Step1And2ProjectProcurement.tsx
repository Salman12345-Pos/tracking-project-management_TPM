import React, { useState } from 'react';
import {
  Building2,
  UserCheck,
  ShieldCheck,
  Wallet,
  Plus,
  Trash2,
  FileText,
  Calendar,
  Send,
  ClipboardCheck,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  AdminForwardStatus,
  CDWProject,
  PreparationDocType,
  ProcurementCategory,
  ProcurementItem,
  ProjectPreparationDoc,
  ProjectSummaryAnalytics,
} from '../types';
import { formatRupiah } from '../utils/scurveCalculations';

interface Step1And2Props {
  project: CDWProject;
  analytics: ProjectSummaryAnalytics;
  onUpdateProject: (updated: CDWProject) => void;
}

export const Step1And2ProjectProcurement: React.FC<Step1And2Props> = ({
  project,
  analytics,
  onUpdateProject,
}) => {
  // State untuk form tambah dokumen Persiapan Project (Revisi 2)
  const [prepType, setPrepType] = useState<PreparationDocType>('Surat Penugasan');
  const [prepNumber, setPrepNumber] = useState('');
  const [prepTitle, setPrepTitle] = useState('');
  const [prepDate, setPrepDate] = useState(new Date().toISOString().slice(0, 10));
  const [prepForwardStatus, setPrepForwardStatus] =
    useState<AdminForwardStatus>('Sudah Diteruskan ke Admin');

  // State untuk form baris baru Procurement
  const [newItemName, setNewItemName] = useState('');
  const [newCategory, setNewCategory] = useState<ProcurementCategory>('Barang');
  const [newQty, setNewQty] = useState<number>(1);
  const [newUnit, setNewUnit] = useState('Unit');
  const [newPrice, setNewPrice] = useState<string>('');
  const [newVendor, setNewVendor] = useState('');

  const handleFieldChange = (field: keyof CDWProject, value: any) => {
    onUpdateProject({
      ...project,
      [field]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  // Handler Tambah Surat Persiapan Project
  const handleAddPreparationDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prepTitle.trim()) return;

    const nextIdx = (project.preparations || []).length + 1;
    const defaultNo = `00${nextIdx}/DOC-CDW/XI/2026`;

    const newDoc: ProjectPreparationDoc = {
      id: `prep-${Date.now()}`,
      docType: prepType,
      docNumber: prepNumber.trim() || defaultNo,
      title: prepTitle.trim(),
      date: prepDate,
      handledByPic: project.picName || 'PIC PT Cipta Duta Wacana',
      adminForwardStatus: prepForwardStatus,
      adminReceivedBy: project.adminName || 'Bagian Admin',
    };

    onUpdateProject({
      ...project,
      preparations: [...(project.preparations || []), newDoc],
      updatedAt: new Date().toISOString(),
    });

    setPrepNumber('');
    setPrepTitle('');
  };

  const handleUpdatePreparationDoc = (
    id: string,
    field: keyof ProjectPreparationDoc,
    value: any
  ) => {
    const updated = (project.preparations || []).map((doc) =>
      doc.id === id ? { ...doc, [field]: value } : doc
    );
    onUpdateProject({
      ...project,
      preparations: updated,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDeletePreparationDoc = (id: string) => {
    onUpdateProject({
      ...project,
      preparations: (project.preparations || []).filter((d) => d.id !== id),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleForwardAllPrepToAdmin = () => {
    const updated = (project.preparations || []).map((doc) => ({
      ...doc,
      adminForwardStatus: 'Diterima & Diverifikasi Admin' as AdminForwardStatus,
      adminReceivedBy: project.adminName || 'Bagian Admin',
    }));
    onUpdateProject({
      ...project,
      preparations: updated,
      updatedAt: new Date().toISOString(),
    });
  };

  // Handler Tambah Baris Procurement
  const handleAddProcurementRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const unitPriceNum = Math.max(0, Number(newPrice) || 0);
    const qtyNum = Math.max(1, Number(newQty) || 1);
    const newItem: ProcurementItem = {
      id: `proc-${Date.now()}`,
      itemName: newItemName.trim(),
      category: newCategory,
      qty: qtyNum,
      unit: newUnit || 'Paket',
      unitPrice: unitPriceNum,
      totalPrice: qtyNum * unitPriceNum,
      vendor: newVendor.trim() || '-',
      handledByPic: project.picName || 'PIC PT Cipta Duta Wacana',
      adminForwardStatus: 'Sudah Diteruskan ke Admin',
    };

    onUpdateProject({
      ...project,
      procurements: [...project.procurements, newItem],
      updatedAt: new Date().toISOString(),
    });

    setNewItemName('');
    setNewQty(1);
    setNewPrice('');
    setNewVendor('');
  };

  const handleUpdateProcurementRow = (
    id: string,
    field: keyof ProcurementItem,
    value: any
  ) => {
    const updatedList = project.procurements.map((item) => {
      if (item.id !== id) return item;
      const updated = { ...item, [field]: value };
      if (field === 'qty' || field === 'unitPrice') {
        const q = Number(updated.qty) || 0;
        const p = Number(updated.unitPrice) || 0;
        updated.totalPrice = q * p;
      } else if (field === 'totalPrice') {
        const tot = Math.max(0, Number(value) || 0);
        updated.totalPrice = tot;
        const q = Number(updated.qty) || 1;
        updated.unitPrice = Math.round(tot / q);
      }
      return updated;
    });

    onUpdateProject({
      ...project,
      procurements: updatedList,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDeleteProcurementRow = (id: string) => {
    onUpdateProject({
      ...project,
      procurements: project.procurements.filter((p) => p.id !== id),
      updatedAt: new Date().toISOString(),
    });
  };

  const sisaSetelahProcurement = analytics.projectValue - analytics.totalProcurement;
  const rasioProcurement =
    analytics.projectValue > 0
      ? ((analytics.totalProcurement / analytics.projectValue) * 100).toFixed(1)
      : '0.0';

  return (
    <div className="space-y-6">
      {/* TAHAP 1: IDENTITAS PROJECT, PM (PENANGGUNG JAWAB), PIC (PERSONAL IN CHARGE) & NILAI PROJECT */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-indigo-500 text-white font-extrabold text-sm flex items-center justify-center shadow">
              1
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                Informasi Project, PM (Penanggung Jawab), PIC (Personal In Charge) & Nilai Project
              </h2>
              <p className="text-xs text-indigo-200">
                PM = Penanggung Jawab Utama • PIC = Personal In Charge (Pengurus Persiapan Project &
                Procurement)
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 font-mono text-xs font-semibold">
            PT CIPTA DUTA WACANA
          </span>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kolom Kiri: Input Form Utama */}
          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  Nama Project yang Dikerjakan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={project.projectName}
                  onChange={(e) => handleFieldChange('projectName', e.target.value)}
                  placeholder="Masukkan nama project..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Kode / No. Kontrak Project
                </label>
                <input
                  type="text"
                  value={project.projectCode}
                  onChange={(e) => handleFieldChange('projectCode', e.target.value)}
                  placeholder="CDW-2026-001"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono font-bold text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* REVISI 1: PM = PENANGGUNG JAWAB & PIC = PERSONAL IN CHARGE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* PM = Penanggung Jawab */}
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-blue-950 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    PM = Penanggung Jawab
                  </label>
                  <span className="px-2 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                    PM PROJECT
                  </span>
                </div>
                <input
                  type="text"
                  value={project.pmName || ''}
                  onChange={(e) => handleFieldChange('pmName', e.target.value)}
                  placeholder="Nama PM (Penanggung Jawab)..."
                  className="w-full px-3.5 py-2 rounded-xl border border-blue-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  value={project.pmRole || ''}
                  onChange={(e) => handleFieldChange('pmRole', e.target.value)}
                  placeholder="Jabatan PM — Penanggung Jawab Project"
                  className="w-full px-3 py-1.5 rounded-lg border border-blue-200 bg-white text-xs text-slate-700"
                />
              </div>

              {/* PIC = Personal In Charge */}
              <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-indigo-950 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-indigo-600" />
                    PIC = Personal In Charge
                  </label>
                  <span className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold">
                    PERSIAPAN & PROCUREMENT
                  </span>
                </div>
                <input
                  type="text"
                  value={project.picName}
                  onChange={(e) => handleFieldChange('picName', e.target.value)}
                  placeholder="Nama PIC (Personal In Charge)..."
                  className="w-full px-3.5 py-2 rounded-xl border border-indigo-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  value={project.picRole}
                  onChange={(e) => handleFieldChange('picRole', e.target.value)}
                  placeholder="PIC — Mengurus Persiapan Project & Procurement"
                  className="w-full px-3 py-1.5 rounded-lg border border-indigo-200 bg-white text-xs text-slate-700"
                />
              </div>
            </div>

            {/* Nilai Project & Bagian Admin */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nilai Project (Rupiah) */}
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-emerald-600" />
                  Nilai Project (Rupiah) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-800">
                    Rp
                  </span>
                  <input
                    type="number"
                    step="1000000"
                    min="0"
                    value={project.projectValue || ''}
                    onChange={(e) =>
                      handleFieldChange('projectValue', Math.max(0, Number(e.target.value) || 0))
                    }
                    placeholder="0"
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-emerald-300 bg-white text-sm font-mono font-extrabold text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-emerald-800 font-medium">Terbaca:</span>
                  <span className="font-mono font-extrabold text-emerald-900 text-sm">
                    {formatRupiah(project.projectValue)}
                  </span>
                </div>
              </div>

              {/* Bagian Admin & Klien */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 mb-1">
                    Bagian Admin Penerima Surat & Invoice
                  </label>
                  <input
                    type="text"
                    value={project.adminName || ''}
                    onChange={(e) => handleFieldChange('adminName', e.target.value)}
                    placeholder="Nama Staf Bagian Admin..."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                      Klien / Pemberi Kerja
                    </label>
                    <input
                      type="text"
                      value={project.clientName}
                      onChange={(e) => handleFieldChange('clientName', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                      Target Selesai
                    </label>
                    <input
                      type="date"
                      value={project.targetEndDate}
                      onChange={(e) => handleFieldChange('targetEndDate', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Ringkasan Peran PM, PIC, Admin & Nilai Project */}
          <div className="lg:col-span-4 bg-slate-900 text-white rounded-2xl p-5 flex flex-col justify-between border border-slate-800">
            <div className="space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                Struktur Tanggung Jawab & Nilai Kontrak
              </div>

              <div className="p-3 rounded-xl bg-slate-800/90 border border-slate-700 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">PM (Penanggung Jawab):</span>
                  <span className="font-bold text-blue-300">{project.pmName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">PIC (Personal In Charge):</span>
                  <span className="font-bold text-indigo-300">{project.picName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Bagian Admin:</span>
                  <span className="font-bold text-emerald-300">{project.adminName}</span>
                </div>
              </div>

              <div className="pt-1">
                <div className="text-xs text-slate-400">Nilai Kontrak Project</div>
                <div className="text-2xl font-mono font-extrabold text-white mt-0.5">
                  {formatRupiah(analytics.projectValue)}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Dokumen Persiapan Project:</span>
                  <span className="font-mono font-bold text-sky-300">
                    {analytics.preparationForwardedCount}/{analytics.totalPreparationDocs} Diteruskan ke Admin
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Total List Procurement ({rasioProcurement}%):</span>
                  <span className="font-mono font-bold text-amber-300">
                    {formatRupiah(analytics.totalProcurement)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800">
              <div className="text-[11px] text-slate-400">
                Selisih Nilai Project dikurangi Total Procurement:
              </div>
              <div
                className={`text-lg font-mono font-extrabold mt-0.5 ${
                  sisaSetelahProcurement >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {sisaSetelahProcurement >= 0 ? '+' : ''}
                {formatRupiah(sisaSetelahProcurement)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TAHAP 2 (REVISI 2): PERSIAPAN PROJECT (SEBELUM PROCUREMENT — DIURUS PIC & DITERUSKAN KE ADMIN) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-sky-900 via-indigo-900 to-slate-900 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-sky-400 text-slate-950 font-extrabold text-sm flex items-center justify-center shadow">
              2
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                Tahap Persiapan Project (Surat Penugasan, Surat Jalan, Surat Material & Lainnya)
              </h2>
              <p className="text-xs text-sky-200">
                Diurus oleh <strong>PIC ({project.picName})</strong> sebelum Procurement, kemudian
                surat diteruskan ke <strong>Bagian Admin ({project.adminName})</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleForwardAllPrepToAdmin}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-sm transition flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            Teruskan Semua Surat ke Bagian Admin
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Form Tambah Dokumen Persiapan Project */}
          <form
            onSubmit={handleAddPreparationDoc}
            className="p-4 rounded-xl bg-sky-50/60 border border-sky-200/80 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Jenis Surat Persiapan
              </label>
              <select
                value={prepType}
                onChange={(e) => setPrepType(e.target.value as PreparationDocType)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold text-indigo-900"
              >
                <option value="Surat Penugasan">📋 Surat Penugasan</option>
                <option value="Surat Jalan">🚚 Surat Jalan</option>
                <option value="Surat Material">📦 Surat Material</option>
                <option value="Surat Izin Kerja (SIK)">🛡️ Surat Izin Kerja (SIK)</option>
                <option value="Berita Acara Survey">📐 Berita Acara Survey</option>
                <option value="Dokumen Lainnya">📄 Dokumen Lainnya</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Nomor Surat
              </label>
              <input
                type="text"
                value={prepNumber}
                onChange={(e) => setPrepNumber(e.target.value)}
                placeholder="001/SP-CDW/XI/2026"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Perihal / Uraian Surat Persiapan <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={prepTitle}
                onChange={(e) => setPrepTitle(e.target.value)}
                placeholder="Contoh: Surat Penugasan Tim Instalasi & PIC..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Status Teruskan ke Admin
              </label>
              <select
                value={prepForwardStatus}
                onChange={(e) => setPrepForwardStatus(e.target.value as AdminForwardStatus)}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
              >
                <option value="Belum Diteruskan">Belum Diteruskan</option>
                <option value="Sudah Diteruskan ke Admin">Sudah Diteruskan ke Admin</option>
                <option value="Diterima & Diverifikasi Admin">Diterima & Diverifikasi Admin</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Tambah Surat
              </button>
            </div>
          </form>

          {/* Tabel Dokumen Persiapan Project */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-3 px-3 text-center w-10 border-r border-slate-200">No</th>
                  <th className="py-3 px-3 text-left w-44 border-r border-slate-200">
                    Jenis Surat Persiapan
                  </th>
                  <th className="py-3 px-3 text-left w-40 border-r border-slate-200">
                    Nomor Surat
                  </th>
                  <th className="py-3 px-3 text-left min-w-[240px] border-r border-slate-200">
                    Perihal / Keterangan Dokumen
                  </th>
                  <th className="py-3 px-2.5 text-center w-32 border-r border-slate-200">
                    Tanggal
                  </th>
                  <th className="py-3 px-3 text-left w-48 border-r border-slate-200 bg-indigo-50/60">
                    Diurus Oleh (PIC)
                  </th>
                  <th className="py-3 px-3 text-left w-56 border-r border-slate-200 bg-emerald-50/60">
                    Diteruskan ke Bagian Admin
                  </th>
                  <th className="py-3 px-2 text-center w-12">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(project.preparations || []).length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Belum ada dokumen persiapan project. Tambahkan Surat Penugasan, Surat Jalan,
                      atau Surat Material di atas.
                    </td>
                  </tr>
                ) : (
                  (project.preparations || []).map((doc, idx) => (
                    <tr key={doc.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-500 border-r border-slate-200">
                        {idx + 1}
                      </td>
                      <td className="p-1.5 border-r border-slate-200">
                        <select
                          value={doc.docType}
                          onChange={(e) =>
                            handleUpdatePreparationDoc(
                              doc.id,
                              'docType',
                              e.target.value as PreparationDocType
                            )
                          }
                          className="w-full px-2 py-1 rounded-md font-bold text-indigo-800 bg-indigo-50/70 border border-indigo-200 text-xs"
                        >
                          <option value="Surat Penugasan">Surat Penugasan</option>
                          <option value="Surat Jalan">Surat Jalan</option>
                          <option value="Surat Material">Surat Material</option>
                          <option value="Surat Izin Kerja (SIK)">Surat Izin Kerja (SIK)</option>
                          <option value="Berita Acara Survey">Berita Acara Survey</option>
                          <option value="Dokumen Lainnya">Dokumen Lainnya</option>
                        </select>
                      </td>
                      <td className="p-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={doc.docNumber}
                          onChange={(e) =>
                            handleUpdatePreparationDoc(doc.id, 'docNumber', e.target.value)
                          }
                          className="w-full px-2 py-1 font-mono font-semibold text-slate-800 rounded border border-transparent hover:border-slate-300 bg-transparent"
                        />
                      </td>
                      <td className="p-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={doc.title}
                          onChange={(e) =>
                            handleUpdatePreparationDoc(doc.id, 'title', e.target.value)
                          }
                          className="w-full px-2 py-1 font-semibold text-slate-900 rounded border border-transparent hover:border-slate-300 bg-transparent"
                        />
                      </td>
                      <td className="p-1.5 border-r border-slate-200 text-center">
                        <input
                          type="date"
                          value={doc.date}
                          onChange={(e) =>
                            handleUpdatePreparationDoc(doc.id, 'date', e.target.value)
                          }
                          className="px-2 py-1 text-xs rounded border border-transparent hover:border-slate-300 bg-transparent"
                        />
                      </td>
                      <td className="p-1.5 border-r border-slate-200 bg-indigo-50/20">
                        <input
                          type="text"
                          value={doc.handledByPic}
                          onChange={(e) =>
                            handleUpdatePreparationDoc(doc.id, 'handledByPic', e.target.value)
                          }
                          className="w-full px-2 py-1 font-bold text-indigo-900 rounded border border-transparent hover:border-indigo-300 bg-transparent"
                        />
                      </td>
                      <td className="p-1.5 border-r border-slate-200 bg-emerald-50/20">
                        <select
                          value={doc.adminForwardStatus}
                          onChange={(e) =>
                            handleUpdatePreparationDoc(
                              doc.id,
                              'adminForwardStatus',
                              e.target.value as AdminForwardStatus
                            )
                          }
                          className={`w-full px-2.5 py-1 rounded-lg font-bold text-[11px] border ${
                            doc.adminForwardStatus === 'Diterima & Diverifikasi Admin'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : doc.adminForwardStatus === 'Sudah Diteruskan ke Admin'
                              ? 'bg-sky-100 text-sky-800 border-sky-300'
                              : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}
                        >
                          <option value="Belum Diteruskan">⏳ Belum Diteruskan</option>
                          <option value="Sudah Diteruskan ke Admin">
                            📤 Sudah Diteruskan ke Admin
                          </option>
                          <option value="Diterima & Diverifikasi Admin">
                            ✅ Diterima & Diverifikasi Admin
                          </option>
                        </select>
                      </td>
                      <td className="py-2 px-2 text-center">
                        <button
                          onClick={() => handleDeletePreparationDoc(doc.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* TAHAP 3: FORM & LIST ROW PROCUREMENT (BARANG & JASA — DIURUS PIC & DITERUSKAN KE ADMIN) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-800 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-sm flex items-center justify-center shadow">
              3
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
                Tahap Procurement Barang & Jasa (Diurus oleh PIC & Diteruskan ke Bagian Admin)
              </h2>
              <p className="text-xs text-slate-300">
                PIC ({project.picName}) mengurus daftar pengadaan barang dan jasa serta meneruskan
                dokumen/PO ke Bagian Admin ({project.adminName})
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-300 block">Total Nilai Procurement</span>
            <span className="font-mono font-extrabold text-sm text-amber-400">
              {formatRupiah(analytics.totalProcurement)}
            </span>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Form Tambah Baris Procurement Baru */}
          <form
            onSubmit={handleAddProcurementRow}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Nama Barang / Jasa Procurement <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="Contoh: Pengadaan Router / Jasa Instalasi..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Jenis</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as ProcurementCategory)}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
              >
                <option value="Barang">📦 Barang</option>
                <option value="Jasa">🛠️ Jasa</option>
              </select>
            </div>

            <div className="sm:col-span-1">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Qty</label>
              <input
                type="number"
                min="1"
                value={newQty}
                onChange={(e) => setNewQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono text-center"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Satuan</label>
              <input
                type="text"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                placeholder="Unit/Paket"
                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Harga Satuan (Rp) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                step="100000"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="Contoh: 25000000"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Tambah Baris
              </button>
            </div>
          </form>

          {/* Tabel List Row Barang & Jasa */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-3 px-2.5 text-center w-10 border-r border-slate-200">No</th>
                  <th className="py-3 px-3 text-left min-w-[230px] border-r border-slate-200">
                    Nama Barang / Jasa (Procurement Item)
                  </th>
                  <th className="py-3 px-2 text-center w-24 border-r border-slate-200">
                    Kategori
                  </th>
                  <th className="py-3 px-2 text-center w-16 border-r border-slate-200">Qty</th>
                  <th className="py-3 px-2 text-center w-20 border-r border-slate-200">Satuan</th>
                  <th className="py-3 px-3 text-right min-w-[140px] border-r border-slate-200">
                    Harga Satuan (Rp)
                  </th>
                  <th className="py-3 px-3 text-right min-w-[150px] border-r border-slate-200">
                    Total Harga (Rp)
                  </th>
                  <th className="py-3 px-2.5 text-left w-40 border-r border-slate-200 bg-indigo-50/50">
                    PIC Pengurus
                  </th>
                  <th className="py-3 px-2.5 text-left w-48 border-r border-slate-200 bg-emerald-50/50">
                    Diteruskan ke Admin
                  </th>
                  <th className="py-3 px-2 text-center w-12">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {project.procurements.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-slate-400">
                      Belum ada item procurement. Silakan tambahkan barang atau jasa pada form di
                      atas.
                    </td>
                  </tr>
                ) : (
                  project.procurements.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-2.5 text-center font-mono font-bold text-slate-500 border-r border-slate-200">
                        {idx + 1}
                      </td>
                      <td className="p-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={item.itemName}
                          onChange={(e) =>
                            handleUpdateProcurementRow(item.id, 'itemName', e.target.value)
                          }
                          className="w-full px-2 py-1.5 rounded border border-transparent hover:border-slate-300 focus:border-indigo-500 focus:bg-white bg-transparent font-semibold text-slate-900 focus:outline-none"
                        />
                      </td>
                      <td className="p-1.5 text-center border-r border-slate-200">
                        <select
                          value={item.category}
                          onChange={(e) =>
                            handleUpdateProcurementRow(
                              item.id,
                              'category',
                              e.target.value as ProcurementCategory
                            )
                          }
                          className={`px-2 py-1 rounded-md font-bold text-[11px] border focus:outline-none ${
                            item.category === 'Barang'
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                              : 'bg-sky-50 text-sky-700 border-sky-200'
                          }`}
                        >
                          <option value="Barang">Barang</option>
                          <option value="Jasa">Jasa</option>
                        </select>
                      </td>
                      <td className="p-1.5 border-r border-slate-200">
                        <input
                          type="number"
                          min="1"
                          value={item.qty}
                          onChange={(e) =>
                            handleUpdateProcurementRow(
                              item.id,
                              'qty',
                              Math.max(1, Number(e.target.value) || 1)
                            )
                          }
                          className="w-full px-2 py-1 text-center font-mono rounded border border-transparent hover:border-slate-300 focus:border-indigo-500 bg-transparent"
                        />
                      </td>
                      <td className="p-1.5 border-r border-slate-200">
                        <input
                          type="text"
                          value={item.unit}
                          onChange={(e) =>
                            handleUpdateProcurementRow(item.id, 'unit', e.target.value)
                          }
                          className="w-full px-2 py-1 text-center rounded border border-transparent hover:border-slate-300 focus:border-indigo-500 bg-transparent"
                        />
                      </td>
                      <td className="p-1.5 border-r border-slate-200">
                        <input
                          type="number"
                          min="0"
                          step="500000"
                          value={item.unitPrice}
                          onChange={(e) =>
                            handleUpdateProcurementRow(
                              item.id,
                              'unitPrice',
                              Math.max(0, Number(e.target.value) || 0)
                            )
                          }
                          className="w-full px-2 py-1 text-right font-mono rounded border border-transparent hover:border-slate-300 focus:border-indigo-500 bg-transparent text-slate-700"
                        />
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 bg-slate-50/60 border-r border-slate-200">
                        {formatRupiah(item.totalPrice)}
                      </td>
                      <td className="p-1.5 border-r border-slate-200 bg-indigo-50/20">
                        <input
                          type="text"
                          value={item.handledByPic || project.picName}
                          onChange={(e) =>
                            handleUpdateProcurementRow(item.id, 'handledByPic', e.target.value)
                          }
                          className="w-full px-2 py-1 font-semibold text-indigo-900 rounded border border-transparent hover:border-slate-300 bg-transparent text-[11px]"
                        />
                      </td>
                      <td className="p-1.5 border-r border-slate-200 bg-emerald-50/20">
                        <select
                          value={item.adminForwardStatus || 'Sudah Diteruskan ke Admin'}
                          onChange={(e) =>
                            handleUpdateProcurementRow(
                              item.id,
                              'adminForwardStatus',
                              e.target.value as AdminForwardStatus
                            )
                          }
                          className={`w-full px-2 py-1 rounded font-bold text-[10px] border ${
                            item.adminForwardStatus === 'Diterima & Diverifikasi Admin'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : item.adminForwardStatus === 'Sudah Diteruskan ke Admin'
                              ? 'bg-sky-100 text-sky-800 border-sky-300'
                              : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}
                        >
                          <option value="Belum Diteruskan">⏳ Belum Diteruskan</option>
                          <option value="Sudah Diteruskan ke Admin">
                            📤 Diteruskan ke Admin
                          </option>
                          <option value="Diterima & Diverifikasi Admin">
                            ✅ Diverifikasi Admin
                          </option>
                        </select>
                      </td>
                      <td className="py-2 px-2 text-center">
                        <button
                          onClick={() => handleDeleteProcurementRow(item.id)}
                          title="Hapus baris procurement"
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="bg-slate-900 text-white font-mono text-xs">
                <tr>
                  <td colSpan={6} className="py-3 px-4 font-sans font-bold text-right border-r border-slate-700">
                    TOTAL HARGA PROCUREMENT (BARANG + JASA):
                  </td>
                  <td className="py-3 px-3 text-right font-extrabold text-amber-400 border-r border-slate-700">
                    {formatRupiah(analytics.totalProcurement)}
                  </td>
                  <td colSpan={3} className="py-3 px-3 font-sans text-[11px] text-slate-300">
                    {rasioProcurement}% dari Nilai Project • Diurus PIC: {project.picName}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
