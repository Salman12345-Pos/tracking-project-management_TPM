import React from 'react';
import { Project, ProjectSummaryAnalytics } from '../types';
import { formatPercent, formatRupiah } from '../utils/scurveCalculations';

interface PrintableProjectReportProps {
  project: Project;
  analytics: ProjectSummaryAnalytics;
}

export const PrintableProjectReport: React.FC<PrintableProjectReportProps> = ({
  project,
  analytics,
}) => {
  const bast = project.bastAndBilling;
  const isProfit = analytics.financialStatus === 'UNTUNG';
  const isLoss = analytics.financialStatus === 'RUGI';
  const costRatioPct =
    analytics.projectValue > 0
      ? ((analytics.totalActualCost / analytics.projectValue) * 100).toFixed(1)
      : '0.0';
  const procRatioPct =
    analytics.projectValue > 0
      ? ((analytics.totalProcurement / analytics.projectValue) * 100).toFixed(1)
      : '0.0';

  const printedDate = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  // Kumpulkan semua foto dokumentasi dari Time Logs
  const allPhotos = (project.timeLogs || []).flatMap((log) =>
    (log.photos || []).map((photo) => ({
      ...photo,
      periodLabel: log.periodLabel,
      activity: log.activity,
    }))
  );

  // Perhitungan koordinat SVG Vektor Kurva S agar selalu tajam dan pasti muncul saat Save PDF
  const svgW = 720;
  const svgH = 235;
  const padL = 48;
  const padR = 24;
  const padT = 22;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const pts = analytics.curvePoints;
  const maxY = Math.max(
    100,
    ...pts.map((p) => Math.ceil(Math.max(p.plannedCum, p.actualCum, p.cashOutPctOfProject) / 20) * 20)
  );

  const getX = (idx: number) => {
    if (pts.length <= 1) return padL + plotW / 2;
    return padL + (idx / (pts.length - 1)) * plotW;
  };
  const getY = (val: number) => {
    const clamped = Math.max(0, Math.min(maxY, val));
    return padT + plotH - (clamped / maxY) * plotH;
  };

  const plannedPolyline = pts.map((p, i) => `${getX(i)},${getY(p.plannedCum)}`).join(' ');
  const actualPolyline = pts.map((p, i) => `${getX(i)},${getY(p.actualCum)}`).join(' ');
  const costPolyline = pts
    .map((p, i) => `${getX(i)},${getY(p.cashOutPctOfProject)}`)
    .join(' ');

  const actualAreaPath =
    pts.length > 0
      ? `M ${getX(0)},${getY(0)} ` +
        pts.map((p, i) => `L ${getX(i)},${getY(p.actualCum)}`).join(' ') +
        ` L ${getX(pts.length - 1)},${getY(0)} Z`
      : '';

  const yTicks = [0, 25, 50, 75, 100];
  if (maxY > 100) yTicks.push(maxY);

  return (
    <div className="print-report text-slate-900 bg-white">
      {/* KOP LAPORAN RESMI */}
      <div className="border-b-2 border-slate-900 pb-3 mb-4 flex items-end justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Laporan Ringkasan Proyek &amp; Evaluasi Kurva S
          </div>
          <h1 className="text-lg font-extrabold text-slate-950 tracking-tight mt-0.5">
            {project.projectName || 'Laporan Tracking Project Management'}
          </h1>
          <div className="text-[11px] text-slate-600 mt-0.5">
            Kode / Kontrak: <strong className="font-mono text-slate-900">{project.projectCode || '-'}</strong>
            {'  •  '}
            Klien: <strong className="text-slate-900">{project.clientName || '-'}</strong>
          </div>
        </div>
        <div className="text-right text-[10px] text-slate-600 leading-relaxed">
          <div>
            Tanggal Cetak: <strong className="text-slate-900">{printedDate}</strong>
          </div>
          <div>
            Periode:{' '}
            <strong className="text-slate-900">
              {project.startDate || '-'} s/d {project.targetEndDate || '-'}
            </strong>
          </div>
        </div>
      </div>

      {/* RINGKASAN EKSEKUTIF (4 KARTU INTI) */}
      <div className="grid grid-cols-4 gap-2.5 mb-5 print-avoid-break">
        <div className="border border-slate-300 rounded-lg p-2.5 bg-slate-50">
          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
            Nilai Project (Kontrak)
          </div>
          <div className="text-sm font-mono font-extrabold text-slate-950 mt-1">
            {formatRupiah(analytics.projectValue)}
          </div>
          <div className="text-[9px] text-slate-500 mt-0.5">
            Procurement: {formatRupiah(analytics.totalProcurement)} ({procRatioPct}%)
          </div>
        </div>

        <div className="border border-slate-300 rounded-lg p-2.5 bg-slate-50">
          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
            Total Cost / Cash Flow Keluar
          </div>
          <div className="text-sm font-mono font-extrabold text-rose-700 mt-1">
            {formatRupiah(analytics.totalActualCost)}
          </div>
          <div className="text-[9px] text-slate-500 mt-0.5">
            Serapan Biaya: {costRatioPct}% dari Nilai Project
          </div>
        </div>

        <div className="border border-slate-300 rounded-lg p-2.5 bg-slate-50">
          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
            Status Penyelesaian
          </div>
          <div className="text-sm font-mono font-extrabold text-emerald-700 mt-1">
            {analytics.totalActualPct.toFixed(1)}% / 100%
          </div>
          <div className="text-[9px] font-bold text-slate-700 mt-0.5">
            {analytics.isCompleted
              ? 'COMPLETED (Selesai 100%)'
              : `IN PROGRESS (Sisa ${analytics.remainingProgressPct.toFixed(1)}%)`}
          </div>
        </div>

        <div
          className={`border rounded-lg p-2.5 ${
            isProfit
              ? 'border-emerald-400 bg-emerald-50'
              : isLoss
              ? 'border-rose-400 bg-rose-50'
              : 'border-slate-300 bg-slate-50'
          }`}
        >
          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-600">
            Evaluasi Akhir ({analytics.financialStatus})
          </div>
          <div
            className={`text-sm font-mono font-extrabold mt-1 ${
              isProfit ? 'text-emerald-800' : isLoss ? 'text-rose-800' : 'text-slate-900'
            }`}
          >
            {analytics.profitOrLossAmount >= 0 ? '+' : ''}
            {formatRupiah(analytics.profitOrLossAmount)}
          </div>
          <div className="text-[9px] font-bold text-slate-600 mt-0.5">
            Margin: {analytics.profitOrLossPct >= 0 ? '+' : ''}
            {analytics.profitOrLossPct.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* BAGIAN 1: INFORMASI PROJECT & PENANGGUNG JAWAB */}
      <section className="mb-4 print-avoid-break">
        <h2 className="text-xs font-extrabold uppercase tracking-wider bg-slate-900 text-white px-3 py-1.5 rounded-t-md">
          1. Informasi Utama Project &amp; Struktur Tim
        </h2>
        <table className="w-full text-[10px] border-collapse border border-slate-300">
          <tbody>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 w-[18%] border-r border-slate-200">
                Nama Project
              </td>
              <td className="py-1.5 px-2.5 font-bold text-slate-950 w-[32%] border-r border-slate-200">
                {project.projectName || '-'}
              </td>
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 w-[18%] border-r border-slate-200">
                Kode / Kontrak
              </td>
              <td className="py-1.5 px-2.5 font-mono font-bold text-slate-900 w-[32%]">
                {project.projectCode || '-'}
              </td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 border-r border-slate-200">
                PM (Penanggung Jawab)
              </td>
              <td className="py-1.5 px-2.5 border-r border-slate-200">
                <strong className="text-slate-950">{project.pmName || '-'}</strong>
                {project.pmRole ? <span className="text-slate-500"> ({project.pmRole})</span> : null}
              </td>
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 border-r border-slate-200">
                PIC (Personal In Charge)
              </td>
              <td className="py-1.5 px-2.5">
                <strong className="text-slate-950">{project.picName || '-'}</strong>
                {project.picRole ? (
                  <span className="text-slate-500"> ({project.picRole})</span>
                ) : null}
              </td>
            </tr>
            <tr>
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 border-r border-slate-200">
                Bagian Admin
              </td>
              <td className="py-1.5 px-2.5 border-r border-slate-200">
                {project.adminName || '-'}
              </td>
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 border-r border-slate-200">
                Klien &amp; Jadwal
              </td>
              <td className="py-1.5 px-2.5">
                {project.clientName || '-'} ({project.startDate || '-'} s/d{' '}
                {project.targetEndDate || '-'})
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* BAGIAN 2: PERSIAPAN PROJECT */}
      <section className="mb-4 print-avoid-break">
        <h2 className="text-xs font-extrabold uppercase tracking-wider bg-slate-900 text-white px-3 py-1.5 rounded-t-md">
          2. Persiapan Project (Surat Penugasan, Surat Jalan, Surat Material &amp; Lainnya)
        </h2>
        <table className="w-full text-[10px] border-collapse border border-slate-300">
          <thead>
            <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
              <th className="py-1.5 px-2 text-center w-8 border-r border-slate-200">No</th>
              <th className="py-1.5 px-2 text-left w-32 border-r border-slate-200">Jenis Surat</th>
              <th className="py-1.5 px-2 text-left w-32 border-r border-slate-200">Nomor Surat</th>
              <th className="py-1.5 px-2 text-left border-r border-slate-200">Perihal / Uraian</th>
              <th className="py-1.5 px-2 text-center w-20 border-r border-slate-200">Tanggal</th>
              <th className="py-1.5 px-2 text-left w-28 border-r border-slate-200">PIC</th>
              <th className="py-1.5 px-2 text-left w-36">Status ke Admin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {(project.preparations || []).length === 0 ? (
              <tr>
                <td colSpan={7} className="py-2.5 px-3 text-center text-slate-400 italic">
                  Tidak ada dokumen persiapan yang tercatat.
                </td>
              </tr>
            ) : (
              project.preparations.map((doc, idx) => (
                <tr key={doc.id}>
                  <td className="py-1.5 px-2 text-center font-mono border-r border-slate-200">
                    {idx + 1}
                  </td>
                  <td className="py-1.5 px-2 font-bold border-r border-slate-200">{doc.docType}</td>
                  <td className="py-1.5 px-2 font-mono border-r border-slate-200">
                    {doc.docNumber || '-'}
                  </td>
                  <td className="py-1.5 px-2 border-r border-slate-200">{doc.title || '-'}</td>
                  <td className="py-1.5 px-2 text-center border-r border-slate-200">
                    {doc.date || '-'}
                  </td>
                  <td className="py-1.5 px-2 border-r border-slate-200">
                    {doc.handledByPic || '-'}
                  </td>
                  <td className="py-1.5 px-2 font-semibold">{doc.adminForwardStatus}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {/* BAGIAN 3: PROCUREMENT BARANG & JASA */}
      <section className="mb-4 print-avoid-break">
        <h2 className="text-xs font-extrabold uppercase tracking-wider bg-slate-900 text-white px-3 py-1.5 rounded-t-md">
          3. Daftar Procurement Barang &amp; Jasa
        </h2>
        <table className="w-full text-[10px] border-collapse border border-slate-300">
          <thead>
            <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
              <th className="py-1.5 px-2 text-center w-8 border-r border-slate-200">No</th>
              <th className="py-1.5 px-2 text-left border-r border-slate-200">
                Uraian Barang / Jasa
              </th>
              <th className="py-1.5 px-2 text-center w-16 border-r border-slate-200">Kategori</th>
              <th className="py-1.5 px-2 text-center w-20 border-r border-slate-200">Qty</th>
              <th className="py-1.5 px-2 text-right w-28 border-r border-slate-200">
                Harga Satuan
              </th>
              <th className="py-1.5 px-2 text-right w-32 border-r border-slate-200">Total Harga</th>
              <th className="py-1.5 px-2 text-left w-32">Status Admin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {(project.procurements || []).length === 0 ? (
              <tr>
                <td colSpan={7} className="py-2.5 px-3 text-center text-slate-400 italic">
                  Tidak ada item procurement yang tercatat.
                </td>
              </tr>
            ) : (
              project.procurements.map((item, idx) => (
                <tr key={item.id}>
                  <td className="py-1.5 px-2 text-center font-mono border-r border-slate-200">
                    {idx + 1}
                  </td>
                  <td className="py-1.5 px-2 font-semibold border-r border-slate-200">
                    {item.itemName}
                  </td>
                  <td className="py-1.5 px-2 text-center border-r border-slate-200">
                    {item.category}
                  </td>
                  <td className="py-1.5 px-2 text-center font-mono border-r border-slate-200">
                    {item.qty} {item.unit}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono border-r border-slate-200">
                    {formatRupiah(item.unitPrice)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono font-bold border-r border-slate-200">
                    {formatRupiah(item.totalPrice)}
                  </td>
                  <td className="py-1.5 px-2">{item.adminForwardStatus || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="bg-slate-100 font-bold border-t border-slate-300">
              <td colSpan={5} className="py-1.5 px-2.5 text-right border-r border-slate-200">
                TOTAL PROCUREMENT (Barang: {formatRupiah(analytics.totalProcurementBarang)} | Jasa:{' '}
                {formatRupiah(analytics.totalProcurementJasa)})
              </td>
              <td className="py-1.5 px-2 text-right font-mono font-extrabold text-slate-950 border-r border-slate-200">
                {formatRupiah(analytics.totalProcurement)}
              </td>
              <td className="py-1.5 px-2 font-mono text-[9px] text-slate-600">
                {procRatioPct}% Nilai Project
              </td>
            </tr>
          </tfoot>
        </table>
      </section>

      {/* BAGIAN 4: TIME LOGS, PROGRESS (%) & CASH FLOW KELUAR */}
      <section className="mb-4 print-avoid-break">
        <h2 className="text-xs font-extrabold uppercase tracking-wider bg-slate-900 text-white px-3 py-1.5 rounded-t-md">
          4. Time Logs / Timeline Pengerjaan, Progress (%) &amp; Cash Flow Keluar
        </h2>
        <table className="w-full text-[9.5px] border-collapse border border-slate-300">
          <thead>
            <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
              <th className="py-1.5 px-2 text-center w-20 border-r border-slate-200">Periode</th>
              <th className="py-1.5 px-2 text-left w-28 border-r border-slate-200">Tanggal</th>
              <th className="py-1.5 px-2 text-left border-r border-slate-200">
                Aktivitas Pengerjaan
              </th>
              <th className="py-1.5 px-1.5 text-right w-14 border-r border-slate-200">Renc. %</th>
              <th className="py-1.5 px-1.5 text-right w-14 border-r border-slate-200">Prog. %</th>
              <th className="py-1.5 px-1.5 text-right w-16 border-r border-slate-200">Kum. %</th>
              <th className="py-1.5 px-2 text-right w-28 border-r border-slate-200">
                Cost Keluar
              </th>
              <th className="py-1.5 px-2 text-right w-28">Kum. Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {analytics.curvePoints.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-2.5 px-3 text-center text-slate-400 italic">
                  Tidak ada data Time Logs yang tercatat.
                </td>
              </tr>
            ) : (
              analytics.curvePoints.map((pt, idx) => {
                const rawLog = project.timeLogs[idx];
                return (
                  <tr key={pt.id}>
                    <td className="py-1.5 px-2 text-center font-mono font-bold border-r border-slate-200">
                      {pt.periodLabel}
                    </td>
                    <td className="py-1.5 px-2 border-r border-slate-200 text-slate-600">
                      {pt.dateRange}
                    </td>
                    <td className="py-1.5 px-2 border-r border-slate-200">
                      <div className="font-semibold text-slate-900">{pt.activity}</div>
                      {rawLog?.costDescription ? (
                        <div className="text-[8.5px] text-slate-500">{rawLog.costDescription}</div>
                      ) : null}
                    </td>
                    <td className="py-1.5 px-1.5 text-right font-mono border-r border-slate-200">
                      {pt.plannedInc.toFixed(1)}%
                    </td>
                    <td className="py-1.5 px-1.5 text-right font-mono font-bold text-emerald-700 border-r border-slate-200">
                      {pt.actualInc.toFixed(1)}%
                    </td>
                    <td className="py-1.5 px-1.5 text-right font-mono font-extrabold bg-emerald-50/70 border-r border-slate-200">
                      {pt.actualCum.toFixed(1)}%
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono text-rose-700 border-r border-slate-200">
                      {formatRupiah(pt.cashOutInc)}
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono font-bold">
                      {formatRupiah(pt.cashOutCum)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          <tfoot>
            <tr className="bg-slate-100 font-bold border-t border-slate-300 font-mono">
              <td colSpan={3} className="py-1.5 px-2.5 text-right font-sans border-r border-slate-200">
                TOTAL AKUMULASI TIME LOGS:
              </td>
              <td className="py-1.5 px-1.5 text-right border-r border-slate-200">
                {analytics.totalPlannedPct.toFixed(1)}%
              </td>
              <td className="py-1.5 px-1.5 text-right text-emerald-800 border-r border-slate-200">
                {analytics.totalActualPct.toFixed(1)}%
              </td>
              <td className="py-1.5 px-1.5 text-right text-emerald-900 border-r border-slate-200">
                {analytics.isCompleted ? '100%' : `${analytics.totalActualPct.toFixed(1)}%`}
              </td>
              <td className="py-1.5 px-2 text-right text-rose-800 border-r border-slate-200">
                {formatRupiah(analytics.totalTimeLogCashOut)}
              </td>
              <td className="py-1.5 px-2 text-right font-extrabold text-slate-950">
                {formatRupiah(analytics.totalActualCost)}
              </td>
            </tr>
          </tfoot>
        </table>
      </section>

      {/* LAMPIRAN DOKUMENTASI FOTO PROGRESS (Hanya tampil jika ada foto) */}
      {allPhotos.length > 0 && (
        <section className="mb-4 print-avoid-break">
          <h2 className="text-xs font-extrabold uppercase tracking-wider bg-slate-900 text-white px-3 py-1.5 rounded-t-md">
            Lampiran Dokumentasi Foto Progress ({allPhotos.length} Foto)
          </h2>
          <div className="border border-slate-300 border-t-0 p-2.5 grid grid-cols-3 gap-2.5">
            {allPhotos.map((ph) => (
              <div
                key={ph.id}
                className="border border-slate-200 rounded-md overflow-hidden bg-slate-50 print-avoid-break"
              >
                <img
                  src={ph.dataUrl}
                  alt={ph.title}
                  className="w-full h-28 object-cover block"
                />
                <div className="p-1.5 text-[9px]">
                  <div className="font-bold text-slate-900 truncate">
                    [{ph.periodLabel}] {ph.title}
                  </div>
                  <div className="text-slate-500 truncate">{ph.uploadedAt}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* BAGIAN 5: BAST & PENAGIHAN ADMIN */}
      <section className="mb-4 print-avoid-break">
        <h2 className="text-xs font-extrabold uppercase tracking-wider bg-slate-900 text-white px-3 py-1.5 rounded-t-md">
          5. BAST &amp; Penagihan Invoice (Bagian Admin)
        </h2>
        <table className="w-full text-[10px] border-collapse border border-slate-300">
          <tbody>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 w-[20%] border-r border-slate-200">
                Nomor &amp; Tanggal BAST
              </td>
              <td className="py-1.5 px-2.5 w-[30%] border-r border-slate-200 font-mono">
                {bast?.bastNumber || '-'} ({bast?.bastDate || '-'})
              </td>
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 w-[20%] border-r border-slate-200">
                Status Kirim ke Admin
              </td>
              <td className="py-1.5 px-2.5 w-[30%] font-bold">
                {bast?.sentToAdminStatus || '-'} ({bast?.adminPicName || '-'})
              </td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 border-r border-slate-200">
                Penandatangan Klien
              </td>
              <td className="py-1.5 px-2.5 border-r border-slate-200">
                {bast?.bastClientSigner || '-'}
              </td>
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 border-r border-slate-200">
                Nomor Invoice / FP
              </td>
              <td className="py-1.5 px-2.5 font-mono">
                {bast?.invoiceNumber || '-'} / {bast?.taxInvoiceNumber || '-'}
              </td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 border-r border-slate-200">
                Nominal Tagihan Invoice
              </td>
              <td className="py-1.5 px-2.5 font-mono font-bold border-r border-slate-200">
                {formatRupiah(bast?.invoiceAmount || 0)}
              </td>
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 border-r border-slate-200">
                Status Pembayaran
              </td>
              <td className="py-1.5 px-2.5 font-bold text-slate-950">
                {bast?.paymentStatus || '-'}
              </td>
            </tr>
            <tr>
              <td className="py-1.5 px-2.5 bg-slate-50 font-bold text-slate-700 border-r border-slate-200">
                Lampiran &amp; Catatan Admin
              </td>
              <td colSpan={3} className="py-1.5 px-2.5">
                {(bast?.includedDocuments || []).length > 0
                  ? bast.includedDocuments.join(', ')
                  : '-'}
                {bast?.adminNotes ? ` — Catatan: ${bast.adminNotes}` : ''}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* BAGIAN 6: GRAFIK KURVA S (VEKTOR SVG RAPI) */}
      <section className="mb-5 print-avoid-break">
        <h2 className="text-xs font-extrabold uppercase tracking-wider bg-slate-900 text-white px-3 py-1.5 rounded-t-md">
          6. Grafik Kurva S Perjalanan Project &amp; Kesimpulan Akhir
        </h2>
        <div className="border border-slate-300 border-t-0 p-3">
          {pts.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400 italic">
              Grafik Kurva S belum tersedia karena data Time Logs masih kosong.
            </div>
          ) : (
            <div>
              {/* Legenda Grafik */}
              <div className="flex flex-wrap items-center justify-center gap-5 text-[10px] font-bold mb-2">
                <span className="flex items-center gap-1.5 text-indigo-700">
                  <span className="w-5 h-0.5 border-t-2 border-dashed border-indigo-600 inline-block" />
                  Kurva S Rencana (%)
                </span>
                <span className="flex items-center gap-1.5 text-emerald-700">
                  <span className="w-5 h-1 bg-emerald-600 rounded inline-block" />
                  Kurva S Progress Berjalan (%)
                </span>
                <span className="flex items-center gap-1.5 text-rose-700">
                  <span className="w-5 h-1 bg-rose-600 rounded inline-block" />
                  Kurva S Cost / Cash Flow (% Nilai Project)
                </span>
              </div>

              {/* SVG Kurva S Vektor */}
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-auto block"
                role="img"
                aria-label="Grafik Kurva S Project"
              >
                {/* Grid Horizontal & Label Y */}
                {yTicks.map((tick) => {
                  const y = getY(tick);
                  const isTarget100 = tick === 100;
                  return (
                    <g key={tick}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={svgW - padR}
                        y2={y}
                        stroke={isTarget100 ? '#0f172a' : '#e2e8f0'}
                        strokeWidth={isTarget100 ? 1.5 : 1}
                        strokeDasharray={isTarget100 ? '5 4' : '3 3'}
                      />
                      <text
                        x={padL - 8}
                        y={y + 3.5}
                        textAnchor="end"
                        fill={isTarget100 ? '#0f172a' : '#64748b'}
                        fontSize="10"
                        fontWeight={isTarget100 ? '700' : '500'}
                        fontFamily="monospace"
                      >
                        {tick}%
                      </text>
                    </g>
                  );
                })}

                {/* Sumbu X & Y */}
                <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#94a3b8" />
                <line
                  x1={padL}
                  y1={padT + plotH}
                  x2={svgW - padR}
                  y2={padT + plotH}
                  stroke="#94a3b8"
                />

                {/* Area Bawah Garis Progress */}
                {actualAreaPath && (
                  <path d={actualAreaPath} fill="#10b981" fillOpacity="0.1" />
                )}

                {/* Garis Kurva S Rencana */}
                {pts.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="2.2"
                    strokeDasharray="5 3"
                    points={plannedPolyline}
                  />
                )}

                {/* Garis Kurva S Progress Berjalan */}
                {pts.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#059669"
                    strokeWidth="3"
                    points={actualPolyline}
                  />
                )}

                {/* Garis Kurva S Cost Keluar (%) */}
                {pts.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth="2.5"
                    points={costPolyline}
                  />
                )}

                {/* Titik Data & Label X */}
                {pts.map((pt, i) => {
                  const cx = getX(i);
                  const yPlan = getY(pt.plannedCum);
                  const yAct = getY(pt.actualCum);
                  const yCost = getY(pt.cashOutPctOfProject);
                  return (
                    <g key={pt.id}>
                      <line
                        x1={cx}
                        y1={padT}
                        x2={cx}
                        y2={padT + plotH}
                        stroke="#f1f5f9"
                        strokeWidth="1"
                      />
                      <circle cx={cx} cy={yPlan} r="3" fill="#4f46e5" />
                      <circle cx={cx} cy={yAct} r="4" fill="#059669" stroke="#ffffff" strokeWidth="1.2" />
                      <circle cx={cx} cy={yCost} r="3.5" fill="#e11d48" stroke="#ffffff" strokeWidth="1.2" />

                      {/* Nilai Progress di atas titik */}
                      <text
                        x={cx}
                        y={yAct - 7}
                        textAnchor="middle"
                        fill="#047857"
                        fontSize="9"
                        fontWeight="700"
                        fontFamily="monospace"
                      >
                        {pt.actualCum.toFixed(0)}%
                      </text>

                      {/* Label Periode Sumbu X */}
                      <text
                        x={cx}
                        y={svgH - 16}
                        textAnchor="middle"
                        fill="#1e293b"
                        fontSize="10"
                        fontWeight="700"
                      >
                        {pt.periodLabel}
                      </text>
                      <text
                        x={cx}
                        y={svgH - 4}
                        textAnchor="middle"
                        fill="#64748b"
                        fontSize="8"
                        fontFamily="monospace"
                      >
                        Cost:{pt.cashOutPctOfProject.toFixed(0)}%
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {/* Ringkasan Kesimpulan Akhir */}
          <div className="mt-3 pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[10px]">
            <div>
              <strong>Status Completion:</strong>{' '}
              <span className="font-bold text-emerald-800">
                {analytics.isCompleted
                  ? '100% COMPLETED (Selesai Penuh)'
                  : `IN PROGRESS (${formatPercent(analytics.totalActualPct, 1)})`}
              </span>
            </div>
            <div>
              <strong>Kesimpulan Finansial:</strong>{' '}
              <span
                className={`font-extrabold ${
                  isProfit ? 'text-emerald-800' : isLoss ? 'text-rose-800' : 'text-slate-900'
                }`}
              >
                PROJECT {analytics.financialStatus} ({analytics.profitOrLossAmount >= 0 ? '+' : ''}
                {formatRupiah(analytics.profitOrLossAmount)} /{' '}
                {analytics.profitOrLossPct >= 0 ? '+' : ''}
                {analytics.profitOrLossPct.toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* BLOK PENGESAHAN / TANDA TANGAN */}
      <div className="grid grid-cols-3 gap-4 text-center text-[10px] pt-2 print-avoid-break">
        <div className="border border-slate-300 rounded-lg p-3">
          <div className="text-slate-600">Disetujui Oleh,</div>
          <div className="font-bold text-slate-900">PM (Penanggung Jawab)</div>
          <div className="h-14" />
          <div className="font-extrabold text-slate-950 underline">
            {project.pmName || '( .................................... )'}
          </div>
          <div className="text-[9px] text-slate-500">{project.pmRole || 'Penanggung Jawab'}</div>
        </div>

        <div className="border border-slate-300 rounded-lg p-3">
          <div className="text-slate-600">Dilaksanakan &amp; Diurus Oleh,</div>
          <div className="font-bold text-slate-900">PIC (Personal In Charge)</div>
          <div className="h-14" />
          <div className="font-extrabold text-slate-950 underline">
            {project.picName || '( .................................... )'}
          </div>
          <div className="text-[9px] text-slate-500">{project.picRole || 'Personal In Charge'}</div>
        </div>

        <div className="border border-slate-300 rounded-lg p-3">
          <div className="text-slate-600">Diterima &amp; Diverifikasi Oleh,</div>
          <div className="font-bold text-slate-900">Bagian Admin (Invoice &amp; Penagihan)</div>
          <div className="h-14" />
          <div className="font-extrabold text-slate-950 underline">
            {project.adminName || '( .................................... )'}
          </div>
          <div className="text-[9px] text-slate-500">Bagian Administrasi &amp; Keuangan</div>
        </div>
      </div>
    </div>
  );
};
