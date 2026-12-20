import {
  CDWProject,
  ComputedTimeLogPoint,
  ProjectSummaryAnalytics,
} from '../types';

export function round2(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function formatPercent(num: number | null | undefined, decimals = 2): string {
  if (num === null || num === undefined || Number.isNaN(num)) return '0%';
  return `${num.toFixed(decimals)}%`;
}

export function formatRupiah(amount: number | null | undefined, compact = false): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return 'Rp 0';
  const isNegative = amount < 0;
  const absVal = Math.abs(amount);

  if (compact) {
    if (absVal >= 1_000_000_000_000) {
      return `${isNegative ? '-' : ''}Rp ${(absVal / 1_000_000_000_000).toFixed(2)} T`;
    }
    if (absVal >= 1_000_000_000) {
      return `${isNegative ? '-' : ''}Rp ${(absVal / 1_000_000_000).toFixed(2)} M`;
    }
    if (absVal >= 1_000_000) {
      return `${isNegative ? '-' : ''}Rp ${(absVal / 1_000_000).toFixed(1)} Jt`;
    }
  }

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateCDWProjectAnalytics(project: CDWProject): ProjectSummaryAnalytics {
  const projectValue = Math.max(0, Number(project.projectValue) || 0);
  const preparations = project.preparations || [];
  const procurements = project.procurements || [];
  const timeLogs = project.timeLogs || [];

  const totalPreparationDocs = preparations.length;
  const preparationForwardedCount = preparations.filter(
    (d) => d.adminForwardStatus !== 'Belum Diteruskan'
  ).length;

  // 1. Hitung Total Procurement Barang & Jasa
  let totalProcurementBarang = 0;
  let totalProcurementJasa = 0;

  for (const item of procurements) {
    const lineTotal =
      Number(item.totalPrice) || (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
    if (item.category === 'Barang') {
      totalProcurementBarang += lineTotal;
    } else {
      totalProcurementJasa += lineTotal;
    }
  }
  const totalProcurement = totalProcurementBarang + totalProcurementJasa;

  // 2. Hitung Perjalanan Time Logs (Progress %, Cash Flow Keluar & Dokumentasi Foto)
  let plannedCum = 0;
  let actualCum = 0;
  let cashOutCum = 0;
  let totalPhotosCount = 0;

  const curvePoints: ComputedTimeLogPoint[] = timeLogs.map((log, idx) => {
    const pInc = Math.max(0, Number(log.plannedProgress) || 0);
    const aInc = Math.max(0, Number(log.actualProgress) || 0);
    const cInc = Math.max(0, Number(log.cashOutCost) || 0);
    const photosCount = Array.isArray(log.photos) ? log.photos.length : 0;

    totalPhotosCount += photosCount;
    plannedCum = round2(Math.min(100, plannedCum + pInc));
    actualCum = round2(Math.min(100, actualCum + aInc));
    cashOutCum += cInc;

    const effectiveCumCost =
      project.costMode === 'separate_procurement_and_cashflow'
        ? cashOutCum + Math.round((actualCum / 100) * totalProcurement)
        : cashOutCum;

    const cashOutPctOfProject =
      projectValue > 0 ? round2((effectiveCumCost / projectValue) * 100) : 0;

    const earnedValueRp = Math.round((actualCum / 100) * projectValue);
    const deviationPct = round2(actualCum - plannedCum);

    return {
      index: idx,
      id: log.id,
      periodLabel: log.periodLabel || `Tahap ${idx + 1}`,
      dateRange: log.dateRange || '-',
      activity: log.activity || '-',
      plannedInc: pInc,
      actualInc: aInc,
      cashOutInc: cInc,
      plannedCum,
      actualCum,
      deviationPct,
      cashOutCum: effectiveCumCost,
      cashOutPctOfProject,
      earnedValueRp,
      projectValueLine: projectValue,
      netPositionAtPeriod: earnedValueRp - effectiveCumCost,
      photoCount: photosCount,
    };
  });

  const totalTimeLogCashOut = cashOutCum;

  const totalActualCost =
    project.costMode === 'separate_procurement_and_cashflow'
      ? totalProcurement + totalTimeLogCashOut
      : totalTimeLogCashOut;

  const totalPlannedPct = plannedCum;
  const totalActualPct = actualCum;
  const remainingProgressPct = round2(Math.max(0, 100 - totalActualPct));
  const isCompleted = totalActualPct >= 100;
  const deviationPct = round2(totalActualPct - totalPlannedPct);

  const earnedValueRp = Math.round((totalActualPct / 100) * projectValue);
  const currentMarginOnProgress = earnedValueRp - totalActualCost;

  const profitOrLossAmount = projectValue - totalActualCost;
  const profitOrLossPct =
    projectValue > 0 ? round2((profitOrLossAmount / projectValue) * 100) : 0;

  let financialStatus: 'UNTUNG' | 'RUGI' | 'IMPAS' = 'IMPAS';
  if (profitOrLossAmount > 0) {
    financialStatus = 'UNTUNG';
  } else if (profitOrLossAmount < 0) {
    financialStatus = 'RUGI';
  }

  return {
    projectValue,
    totalPreparationDocs,
    preparationForwardedCount,
    totalProcurementBarang,
    totalProcurementJasa,
    totalProcurement,
    totalTimeLogCashOut,
    totalActualCost,
    totalPhotosCount,
    totalPlannedPct,
    totalActualPct,
    remainingProgressPct,
    isCompleted,
    deviationPct,
    profitOrLossAmount,
    profitOrLossPct,
    financialStatus,
    earnedValueRp,
    currentMarginOnProgress,
    curvePoints,
  };
}
