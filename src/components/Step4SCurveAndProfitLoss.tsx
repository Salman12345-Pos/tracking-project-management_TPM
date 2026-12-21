import React, { useState } from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  DollarSign,
  Clock,
} from 'lucide-react';
import { Project, ProjectSummaryAnalytics } from '../types';
import { formatPercent, formatRupiah } from '../utils/scurveCalculations';

interface Step4Props {
  project: Project;
  analytics: ProjectSummaryAnalytics;
}

export const Step4SCurveAndProfitLoss: React.FC<Step4Props> = ({
  project,
  analytics,
}) => {
  const [chartMode, setChartMode] = useState<'percent_scurve' | 'rupiah_scurve'>('percent_scurve');

  const isProfit = analytics.financialStatus === 'UNTUNG';
  const isLoss = analytics.financialStatus === 'RUGI';

  const renderCustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const data = payload[0].payload;
    const isPeriodProfit = data.netPositionAtPeriod >= 0;

    return (
      <div className="bg-slate-900/95 text-white p-4 rounded-xl shadow-2xl border border-slate-700 text-xs min-w-[270px]">
        <div className="border-b border-slate-700 pb-2 mb-2.5">
          <div className="font-extrabold text-sm text-indigo-300">
            {data.periodLabel} <span className="text-slate-400 font-normal">({data.dateRange})</span>
          </div>
          <div className="text-[11px] text-slate-300 mt-0.5 line-clamp-2">{data.activity}</div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-slate-300">Kumulatif Rencana:</span>
            <span className="font-mono font-bold text-indigo-300">
              {formatPercent(data.plannedCum, 1)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-300">Kumulatif Progress Berjalan:</span>
            <span className="font-mono font-extrabold text-emerald-400">
              {formatPercent(data.actualCum, 1)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-300">Kumulatif Cost / Cash Flow:</span>
            <span className="font-mono font-bold text-rose-400">
              {formatRupiah(data.cashOutCum)} ({formatPercent(data.cashOutPctOfProject, 1)})
            </span>
          </div>

          <div className="border-t border-slate-700 pt-2 mt-2 flex justify-between items-center">
            <span className="text-slate-300">Nilai Progres (Rp):</span>
            <span className="font-mono font-bold text-white">
              {formatRupiah(data.earnedValueRp)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-300">Posisi Margin Saat Ini:</span>
            <span
              className={`font-mono font-extrabold px-1.5 py-0.5 rounded ${
                isPeriodProfit
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-rose-500/20 text-rose-300'
              }`}
            >
              {isPeriodProfit ? 'UNTUNG +' : 'RUGI '}
              {formatRupiah(data.netPositionAtPeriod)}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const maxPctY = Math.max(
    105,
    ...analytics.curvePoints.map((p) => Math.ceil(p.cashOutPctOfProject + 10))
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header Step 6 */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-xl bg-indigo-500 text-white font-extrabold text-sm flex items-center justify-center shadow">
            6
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-bold">
              Kurva S Perjalanan Project & Evaluasi Akhir (Status Complete & Untung / Rugi)
            </h2>
            <p className="text-xs text-indigo-200">
              Visualisasi Kurva S dari Time Logs pengerjaan, pencapaian 100% Project Completion,
              serta kesimpulan akhir Untung atau Rugi
            </p>
          </div>
        </div>

        {/* Switcher Mode Kurva S */}
        <div className="inline-flex rounded-xl bg-slate-800 p-1 border border-slate-700 no-print">
          <button
            onClick={() => setChartMode('percent_scurve')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              chartMode === 'percent_scurve'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Kurva S Progress & Biaya (%)
          </button>
          <button
            onClick={() => setChartMode('rupiah_scurve')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              chartMode === 'rupiah_scurve'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            Kurva S Nilai Rupiah (Rp)
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* BAGIAN UTAMA KESIMPULAN: STATUS COMPLETION 100% & VONIS UNTUNG / RUGI */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Kartu Status Project Completion (100%) */}
          <div
            className={`lg:col-span-5 rounded-2xl p-5 border-2 flex flex-col justify-between ${
              analytics.isCompleted
                ? 'bg-emerald-50/70 border-emerald-400'
                : 'bg-amber-50/70 border-amber-300'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  1. Status Penyelesaian Project
                </span>
                {analytics.isCompleted ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    100% COMPLETED
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-amber-500 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-sm">
                    <Clock className="w-4 h-4" />
                    IN PROGRESS ({analytics.totalActualPct.toFixed(1)}%)
                  </span>
                )}
              </div>

              <div className="pt-1">
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {analytics.isCompleted
                    ? 'Project Telah Selesai 100%'
                    : `Progress Berjalan: ${analytics.totalActualPct.toFixed(1)}%`}
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {analytics.isCompleted
                    ? `Seluruh tahapan Time Logs telah selesai 100%, BAST diserahkan ke Bagian Admin (${
                        project.adminName || '-'
                      }) untuk penagihan.`
                    : `Masih tersisa ${analytics.remainingProgressPct.toFixed(
                        1
                      )}% tahapan pekerjaan untuk mencapai 100% Project Completion.`}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/80 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">PM (Penanggung Jawab):</span>
                <strong className="text-slate-900">{project.pmName || '-'}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">PIC (Personal In Charge):</span>
                <strong className="text-slate-900">{project.picName || '-'}</strong>
              </div>
            </div>
          </div>

          {/* Kartu Vonis Untung / Rugi (Profit & Loss) */}
          <div
            className={`lg:col-span-7 rounded-2xl p-5 border-2 flex flex-col justify-between ${
              isProfit
                ? 'bg-emerald-950 text-white border-emerald-500 shadow-lg'
                : isLoss
                ? 'bg-rose-950 text-white border-rose-500 shadow-lg'
                : 'bg-slate-900 text-white border-slate-600'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                  2. Kesimpulan Finansial Project (Untung / Rugi)
                </span>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3.5 py-1 rounded-xl font-extrabold text-sm sm:text-base flex items-center gap-1.5 ${
                      isProfit
                        ? 'bg-emerald-500 text-slate-950'
                        : isLoss
                        ? 'bg-rose-500 text-white'
                        : 'bg-slate-700 text-white'
                    }`}
                  >
                    {isProfit ? (
                      <>
                        <TrendingUp className="w-5 h-5" />
                        PROJECT UNTUNG (PROFIT)
                      </>
                    ) : isLoss ? (
                      <>
                        <TrendingDown className="w-5 h-5" />
                        PROJECT RUGI (OVERBUDGET)
                      </>
                    ) : (
                      'PROJECT IMPAS (BREAK-EVEN)'
                    )}
                  </span>
                  <span
                    className={`font-mono font-extrabold text-lg ${
                      isProfit ? 'text-emerald-300' : isLoss ? 'text-rose-300' : 'text-slate-200'
                    }`}
                  >
                    ({analytics.profitOrLossPct >= 0 ? '+' : ''}
                    {analytics.profitOrLossPct.toFixed(2)}%)
                  </span>
                </div>

                <div className="text-2xl sm:text-3xl font-mono font-extrabold pt-1">
                  {analytics.profitOrLossAmount >= 0 ? '+' : ''}
                  {formatRupiah(analytics.profitOrLossAmount)}
                </div>
                <p className="text-xs text-slate-300">
                  {isProfit
                    ? `Total pengeluaran biaya (cash flow) lebih hemat dibanding Nilai Project, menghasilkan keuntungan bersih sebesar ${formatRupiah(
                        analytics.profitOrLossAmount
                      )}.`
                    : isLoss
                    ? `Total pengeluaran biaya (cash flow) melebihi Nilai Project sebesar ${formatRupiah(
                        Math.abs(analytics.profitOrLossAmount)
                      )}.`
                    : 'Total pengeluaran biaya sama dengan Nilai Project (atau belum ada data nilai/biaya).'}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div className="bg-black/25 p-2.5 rounded-xl">
                <span className="font-sans text-[11px] text-slate-300 block">Nilai Project:</span>
                <span className="font-bold text-white text-sm">
                  {formatRupiah(analytics.projectValue)}
                </span>
              </div>
              <div className="bg-black/25 p-2.5 rounded-xl">
                <span className="font-sans text-[11px] text-slate-300 block">
                  Total List Procurement:
                </span>
                <span className="font-bold text-amber-300 text-sm">
                  {formatRupiah(analytics.totalProcurement)}
                </span>
              </div>
              <div className="bg-black/25 p-2.5 rounded-xl">
                <span className="font-sans text-[11px] text-slate-300 block">
                  Total Cost / Cash Flow Keluar:
                </span>
                <span className="font-bold text-rose-300 text-sm">
                  {formatRupiah(analytics.totalActualCost)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* GRAFIK KURVA S UTAMA */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                {chartMode === 'percent_scurve'
                  ? 'Grafik Kurva S: Rencana (%) vs Progress Berjalan (100% Complete) vs Cost Keluar (% Nilai Project)'
                  : 'Grafik Kurva S Rupiah: Nilai Progres Fisik (Rp) vs Kumulatif Cash Flow Keluar (Rp)'}
              </h3>
              <p className="text-xs text-slate-500">
                {chartMode === 'percent_scurve'
                  ? 'Jika Garis Hijau (Progress) mencapai 100% sedangkan Garis Merah (Biaya Keluar) berada di bawah 100%, selisihnya adalah Margin Keuntungan (Untung).'
                  : 'Membandingkan akumulasi uang keluar (Cash Flow) terhadap batas Pagu Nilai Project dalam Rupiah.'}
              </p>
            </div>
          </div>

          <div className="h-[410px] w-full bg-white p-4 rounded-xl border border-slate-200">
            {analytics.curvePoints.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-2">
                <TrendingUp className="w-10 h-10 text-slate-300" />
                <p className="text-sm font-bold text-slate-500">Grafik Kurva S Belum Tersedia</p>
                <p className="text-xs max-w-md">
                  Tambahkan data tahapan pada <strong>Tahap 4 (Time Logs)</strong> untuk menampilkan
                  perjalanan Kurva S secara otomatis.
                </p>
              </div>
            ) : chartMode === 'percent_scurve' ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={analytics.curvePoints}
                  margin={{ top: 20, right: 30, left: 5, bottom: 10 }}
                >
                  <defs>
                    <linearGradient id="actualAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="periodLabel"
                    tick={{ fill: '#334155', fontSize: 12, fontWeight: 700 }}
                  />
                  <YAxis
                    domain={[0, maxPctY]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fill: '#475569', fontSize: 11 }}
                  />
                  <Tooltip content={renderCustomTooltip} />
                  <Legend
                    verticalAlign="top"
                    height={36}
                    wrapperStyle={{ fontSize: '12px', fontWeight: 700 }}
                  />

                  <ReferenceLine
                    y={100}
                    stroke="#0f172a"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    label={{
                      value: 'Target Project Completion 100% / Batas Nilai Project (100%)',
                      position: 'insideTopLeft',
                      fill: '#0f172a',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  />

                  <Bar
                    dataKey="actualInc"
                    name="Progress Periode Ini (%)"
                    fill="#a7f3d0"
                    radius={[4, 4, 0, 0]}
                    barSize={24}
                  />

                  <Area
                    type="monotone"
                    dataKey="actualCum"
                    fill="url(#actualAreaGrad)"
                    stroke="none"
                    legendType="none"
                    tooltipType="none"
                  />

                  <Line
                    type="monotone"
                    dataKey="plannedCum"
                    name="Kurva S Rencana Timeline (%)"
                    stroke="#4f46e5"
                    strokeWidth={3}
                    strokeDasharray="5 3"
                    dot={{ r: 4, fill: '#4f46e5' }}
                  />

                  <Line
                    type="monotone"
                    dataKey="actualCum"
                    name="Kurva S Progress Project Berjalan (%)"
                    stroke="#059669"
                    strokeWidth={4}
                    dot={{ r: 5.5, fill: '#059669', stroke: '#fff', strokeWidth: 2 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="cashOutPctOfProject"
                    name="Kurva S Cost / Cash Flow Keluar (% dari Nilai Project)"
                    stroke="#e11d48"
                    strokeWidth={3.5}
                    dot={{ r: 5, fill: '#e11d48', stroke: '#fff', strokeWidth: 2 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={analytics.curvePoints}
                  margin={{ top: 20, right: 30, left: 20, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="periodLabel"
                    tick={{ fill: '#334155', fontSize: 12, fontWeight: 700 }}
                  />
                  <YAxis
                    tickFormatter={(v) => formatRupiah(v, true)}
                    tick={{ fill: '#475569', fontSize: 11 }}
                    width={95}
                  />
                  <Tooltip content={renderCustomTooltip} />
                  <Legend
                    verticalAlign="top"
                    height={36}
                    wrapperStyle={{ fontSize: '12px', fontWeight: 700 }}
                  />

                  <ReferenceLine
                    y={analytics.projectValue}
                    stroke="#4f46e5"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    label={{
                      value: `Nilai Project: ${formatRupiah(analytics.projectValue)}`,
                      position: 'insideTopLeft',
                      fill: '#4f46e5',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  />

                  <Bar
                    dataKey="cashOutInc"
                    name="Cash Flow Keluar Periode Ini (Rp)"
                    fill="#fecdd3"
                    radius={[4, 4, 0, 0]}
                    barSize={24}
                  />

                  <Line
                    type="monotone"
                    dataKey="earnedValueRp"
                    name="Nilai Hasil Progress Berjalan (Rp)"
                    stroke="#059669"
                    strokeWidth={4}
                    dot={{ r: 5, fill: '#059669' }}
                  />

                  <Line
                    type="monotone"
                    dataKey="cashOutCum"
                    name="Kumulatif Cost / Cash Flow Keluar (Rp)"
                    stroke="#e11d48"
                    strokeWidth={3.5}
                    dot={{ r: 5, fill: '#e11d48' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* TABEL MATRIKS RINGKASAN KURVA S & POSISI UNTUNG/RUGI PER TIME LOG */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
              Tabel Data Perjalanan Kurva S (Progress Completion 100% & Cash Flow Untung/Rugi)
            </span>
            <span className="text-xs font-semibold text-slate-600">
              PM: <strong className="text-blue-700">{project.pmName || '-'}</strong> • PIC:{' '}
              <strong className="text-indigo-700">{project.picName || '-'}</strong>
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse text-right font-mono">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-sans font-bold">
                  <th className="py-2.5 px-3 text-left sticky left-0 bg-slate-50 border-r border-slate-200 min-w-[230px]">
                    Indikator Kurva S
                  </th>
                  {analytics.curvePoints.map((pt) => (
                    <th
                      key={pt.id}
                      className="py-2 px-3 text-center border-r border-slate-200 min-w-[120px]"
                    >
                      <div className="text-indigo-900">{pt.periodLabel}</div>
                      <div className="text-[10px] font-normal text-slate-400">{pt.dateRange}</div>
                    </th>
                  ))}
                  <th className="py-2 px-3 text-center bg-slate-900 text-white min-w-[140px]">
                    STATUS AKHIR
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-[11px]">
                <tr>
                  <td className="py-2 px-3 text-left font-sans font-semibold text-indigo-800 sticky left-0 bg-white border-r border-slate-200">
                    Kumulatif Rencana Timeline (%)
                  </td>
                  {analytics.curvePoints.map((pt) => (
                    <td
                      key={pt.id}
                      className="py-2 px-3 border-r border-slate-100 text-indigo-700 font-bold"
                    >
                      {pt.plannedCum.toFixed(1)}%
                    </td>
                  ))}
                  <td className="py-2 px-3 text-center font-bold bg-slate-100 text-indigo-900">
                    {analytics.totalPlannedPct.toFixed(1)}%
                  </td>
                </tr>

                <tr className="bg-emerald-50/50">
                  <td className="py-2 px-3 text-left font-sans font-bold text-emerald-900 sticky left-0 bg-emerald-50 border-r border-slate-200">
                    Kumulatif Progress Berjalan (%)
                  </td>
                  {analytics.curvePoints.map((pt) => (
                    <td
                      key={pt.id}
                      className="py-2 px-3 border-r border-emerald-100 text-emerald-800 font-extrabold"
                    >
                      {pt.actualCum.toFixed(1)}%
                    </td>
                  ))}
                  <td className="py-2 px-3 text-center font-extrabold bg-emerald-600 text-white">
                    {analytics.totalActualPct.toFixed(1)}%{' '}
                    {analytics.isCompleted ? '(COMPLETE)' : ''}
                  </td>
                </tr>

                <tr>
                  <td className="py-2 px-3 text-left font-sans font-semibold text-slate-700 sticky left-0 bg-white border-r border-slate-200">
                    Cost / Cash Flow Keluar Periode (Rp)
                  </td>
                  {analytics.curvePoints.map((pt) => (
                    <td key={pt.id} className="py-2 px-3 border-r border-slate-100 text-rose-700">
                      {formatRupiah(pt.cashOutInc)}
                    </td>
                  ))}
                  <td className="py-2 px-3 text-right font-bold bg-slate-100 text-rose-800">
                    {formatRupiah(analytics.totalTimeLogCashOut)}
                  </td>
                </tr>

                <tr className="bg-rose-50/40">
                  <td className="py-2 px-3 text-left font-sans font-bold text-rose-900 sticky left-0 bg-rose-50 border-r border-slate-200">
                    Kumulatif Cost / Cash Flow (Rp)
                  </td>
                  {analytics.curvePoints.map((pt) => (
                    <td
                      key={pt.id}
                      className="py-2 px-3 border-r border-rose-100 text-rose-800 font-bold"
                    >
                      {formatRupiah(pt.cashOutCum)}
                    </td>
                  ))}
                  <td className="py-2 px-3 text-right font-extrabold bg-rose-700 text-white">
                    {formatRupiah(analytics.totalActualCost)}
                  </td>
                </tr>

                <tr className="bg-slate-900 text-white font-bold">
                  <td className="py-2.5 px-3 text-left font-sans sticky left-0 bg-slate-900 border-r border-slate-700">
                    SELISIH / MARGIN (UNTUNG / RUGI)
                  </td>
                  {analytics.curvePoints.map((pt) => (
                    <td
                      key={pt.id}
                      className={`py-2.5 px-3 border-r border-slate-800 ${
                        pt.netPositionAtPeriod >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {pt.netPositionAtPeriod >= 0 ? '+' : ''}
                      {formatRupiah(pt.netPositionAtPeriod, true)}
                    </td>
                  ))}
                  <td
                    className={`py-2.5 px-3 text-right font-extrabold ${
                      isProfit
                        ? 'bg-emerald-500 text-slate-950'
                        : isLoss
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-700 text-white'
                    }`}
                  >
                    {analytics.financialStatus}: {analytics.profitOrLossAmount >= 0 ? '+' : ''}
                    {formatRupiah(analytics.profitOrLossAmount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Kolom Pengesahan & Tanda Tangan Resmi */}
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-600">Disetujui Oleh,</div>
            <div className="text-[11px] text-blue-700 font-bold">PM (Penanggung Jawab)</div>
            <div className="h-14"></div>
            <div className="font-extrabold text-slate-900 underline">
              {project.pmName || '( .............................. )'}
            </div>
            <div className="text-[11px] text-slate-500">{project.pmRole || 'Penanggung Jawab'}</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-600">Dilaksanakan & Diurus Oleh,</div>
            <div className="text-[11px] text-indigo-700 font-bold">PIC (Personal In Charge)</div>
            <div className="h-14"></div>
            <div className="font-extrabold text-slate-900 underline">
              {project.picName || '( .............................. )'}
            </div>
            <div className="text-[11px] text-slate-500">{project.picRole || 'Personal In Charge'}</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-600">Diterima & Diverifikasi Oleh,</div>
            <div className="text-[11px] text-emerald-700 font-bold">
              Bagian Admin (Invoice & Penagihan)
            </div>
            <div className="h-14"></div>
            <div className="font-extrabold text-slate-900 underline">
              {project.adminName || '( .............................. )'}
            </div>
            <div className="text-[11px] text-slate-500">Bagian Administrasi & Keuangan</div>
          </div>
        </div>
      </div>
    </div>
  );
};
