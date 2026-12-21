import { Project, ProjectSummaryAnalytics } from '../types';
import { formatRupiah } from './scurveCalculations';

/**
 * Menghasilkan file Microsoft Excel (.xls) yang rapi, berwarna, dan berborder lengkap
 * untuk Laporan Tracking Project Management.
 */
export function exportFormattedExcel(
  project: Project,
  analytics: ProjectSummaryAnalytics
): void {
  const isProfit = analytics.financialStatus === 'UNTUNG';
  const isLoss = analytics.financialStatus === 'RUGI';

  const prepRowsHtml =
    (project.preparations || []).length > 0
      ? (project.preparations || [])
          .map(
            (doc, idx) => `
      <tr>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">${idx + 1}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; font-weight:bold;">${doc.docType}</td>
        <td style="border:1px solid #cbd5e1; padding:6px;">${doc.docNumber || '-'}</td>
        <td style="border:1px solid #cbd5e1; padding:6px;">${doc.title || '-'}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">${doc.date || '-'}</td>
        <td style="border:1px solid #cbd5e1; padding:6px;">${doc.handledByPic || '-'}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; font-weight:bold; color:${
          doc.adminForwardStatus === 'Belum Diteruskan' ? '#b45309' : '#047857'
        };">${doc.adminForwardStatus}</td>
        <td style="border:1px solid #cbd5e1; padding:6px;">${doc.adminReceivedBy || '-'}</td>
      </tr>`
          )
          .join('')
      : `<tr><td colspan="8" style="border:1px solid #cbd5e1; padding:8px; text-align:center; color:#64748b;">Belum ada data dokumen persiapan</td></tr>`;

  const procRowsHtml =
    (project.procurements || []).length > 0
      ? (project.procurements || [])
          .map(
            (p, idx) => `
      <tr>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">${idx + 1}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; font-weight:bold;">${p.itemName}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">${p.category}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">${p.qty}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">${p.unit}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:right;">${formatRupiah(
          p.unitPrice
        )}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:right; font-weight:bold;">${formatRupiah(
          p.totalPrice
        )}</td>
        <td style="border:1px solid #cbd5e1; padding:6px;">${
          p.handledByPic || project.picName || '-'
        }</td>
        <td style="border:1px solid #cbd5e1; padding:6px;">${p.adminForwardStatus || '-'}</td>
      </tr>`
          )
          .join('')
      : `<tr><td colspan="9" style="border:1px solid #cbd5e1; padding:8px; text-align:center; color:#64748b;">Belum ada data procurement</td></tr>`;

  const timeLogRowsHtml =
    analytics.curvePoints.length > 0
      ? analytics.curvePoints
          .map((pt, idx) => {
            const rawLog = project.timeLogs[idx];
            const photoNames =
              (rawLog?.photos || []).map((ph) => ph.title).join(', ') || 'Tidak ada foto';
            return `
      <tr>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:center; font-weight:bold;">${
          pt.periodLabel
        }</td>
        <td style="border:1px solid #cbd5e1; padding:6px;">${pt.dateRange}</td>
        <td style="border:1px solid #cbd5e1; padding:6px;">${pt.activity}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:right;">${pt.plannedInc.toFixed(
          1
        )}%</td>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:right; font-weight:bold; color:#047857;">${pt.actualInc.toFixed(
          1
        )}%</td>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:right; font-weight:bold; background:#ecfdf5;">${pt.actualCum.toFixed(
          1
        )}%</td>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:right; color:#be123c;">${formatRupiah(
          pt.cashOutInc
        )}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:right; font-weight:bold;">${formatRupiah(
          pt.cashOutCum
        )}</td>
        <td style="border:1px solid #cbd5e1; padding:6px;">${
          pt.photoCount
        } Foto (${photoNames})</td>
      </tr>`;
          })
          .join('')
      : `<tr><td colspan="9" style="border:1px solid #cbd5e1; padding:8px; text-align:center; color:#64748b;">Belum ada data time logs</td></tr>`;

  const bast = project.bastAndBilling;

  const htmlExcel = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="UTF-8" />
      <!--[if gte mso 9]>
      <xml>
        <x:ExcelWorkbook>
          <x:ExcelWorksheets>
            <x:ExcelWorksheet>
              <x:Name>Laporan Project</x:Name>
              <x:WorksheetOptions>
                <x:DisplayGridlines/>
              </x:WorksheetOptions>
            </x:ExcelWorksheet>
          </x:ExcelWorksheets>
        </x:ExcelWorkbook>
      </xml>
      <![endif]-->
      <style>
        body { font-family: Arial, sans-serif; font-size: 11pt; color: #0f172a; }
        table { border-collapse: collapse; width: 100%; margin-bottom: 18px; }
      </style>
    </head>
    <body>
      <table>
        <tr>
          <td colspan="9" style="background:#0f172a; color:#ffffff; font-size:15pt; font-weight:bold; padding:12px;">
            LAPORAN TRACKING PROJECT MANAGEMENT &amp; KURVA S
          </td>
        </tr>
        <tr>
          <td colspan="9" style="background:#eef2ff; color:#312e81; font-size:10pt; padding:8px; border:1px solid #c7d2fe;">
            Dicetak Otomatis pada: ${new Date().toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })} | Kode Project: <b>${project.projectCode || '-'}</b>
          </td>
        </tr>
      </table>

      <!-- 1. IDENTITAS PROJECT, PM & PIC -->
      <table>
        <tr>
          <td colspan="4" style="background:#1e293b; color:#ffffff; font-weight:bold; padding:8px;">
            1. INFORMASI UTAMA PROJECT, PM (PENANGGUNG JAWAB) &amp; PIC (PERSONAL IN CHARGE)
          </td>
        </tr>
        <tr>
          <td style="border:1px solid #cbd5e1; padding:6px; background:#f8fafc; font-weight:bold; width:220px;">Nama Project</td>
          <td style="border:1px solid #cbd5e1; padding:6px; font-weight:bold;">${project.projectName || '-'}</td>
          <td style="border:1px solid #cbd5e1; padding:6px; background:#f8fafc; font-weight:bold; width:220px;">Nilai Project (Kontrak)</td>
          <td style="border:1px solid #cbd5e1; padding:6px; font-weight:bold; color:#047857; font-size:12pt;">${formatRupiah(
            analytics.projectValue
          )}</td>
        </tr>
        <tr>
          <td style="border:1px solid #cbd5e1; padding:6px; background:#f8fafc; font-weight:bold;">PM (Penanggung Jawab)</td>
          <td style="border:1px solid #cbd5e1; padding:6px; font-weight:bold; color:#1e40af;">${
            project.pmName || '-'
          }${project.pmRole ? ` (${project.pmRole})` : ''}</td>
          <td style="border:1px solid #cbd5e1; padding:6px; background:#f8fafc; font-weight:bold;">PIC (Personal In Charge)</td>
          <td style="border:1px solid #cbd5e1; padding:6px; font-weight:bold; color:#4338ca;">${
            project.picName || '-'
          }${project.picRole ? ` (${project.picRole})` : ''}</td>
        </tr>
        <tr>
          <td style="border:1px solid #cbd5e1; padding:6px; background:#f8fafc; font-weight:bold;">Bagian Admin Penerima</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">${project.adminName || '-'}</td>
          <td style="border:1px solid #cbd5e1; padding:6px; background:#f8fafc; font-weight:bold;">Klien &amp; Jadwal</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">${project.clientName || '-'} (${
    project.startDate || '-'
  } s/d ${project.targetEndDate || '-'})</td>
        </tr>
      </table>

      <!-- 2. PERSIAPAN PROJECT -->
      <table>
        <tr>
          <td colspan="8" style="background:#1e293b; color:#ffffff; font-weight:bold; padding:8px;">
            2. TAHAP PERSIAPAN PROJECT (DIURUS OLEH PIC &amp; DITERUSKAN KE BAGIAN ADMIN)
          </td>
        </tr>
        <tr style="background:#e2e8f0; font-weight:bold;">
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">No</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">Jenis Surat / Dokumen</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">Nomor Surat</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">Perihal / Keterangan</td>
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">Tanggal</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">Diurus Oleh (PIC)</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">Status Diteruskan ke Admin</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">Admin Penerima</td>
        </tr>
        ${prepRowsHtml}
      </table>

      <!-- 3. PROCUREMENT BARANG & JASA -->
      <table>
        <tr>
          <td colspan="9" style="background:#1e293b; color:#ffffff; font-weight:bold; padding:8px;">
            3. DAFTAR PROCUREMENT BARANG &amp; JASA (DIURUS OLEH PIC &amp; DITERUSKAN KE ADMIN)
          </td>
        </tr>
        <tr style="background:#e2e8f0; font-weight:bold;">
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">No</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">Nama Barang / Jasa</td>
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">Kategori</td>
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">Qty</td>
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">Satuan</td>
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:right;">Harga Satuan (Rp)</td>
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:right;">Total Harga (Rp)</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">PIC Pengurus</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">Status ke Admin</td>
        </tr>
        ${procRowsHtml}
        <tr style="background:#fef3c7; font-weight:bold;">
          <td colspan="6" style="border:1px solid #cbd5e1; padding:8px; text-align:right;">TOTAL NILAI PROCUREMENT (BARANG + JASA):</td>
          <td style="border:1px solid #cbd5e1; padding:8px; text-align:right; color:#b45309;">${formatRupiah(
            analytics.totalProcurement
          )}</td>
          <td colspan="2" style="border:1px solid #cbd5e1; padding:8px;">Barang: ${formatRupiah(
            analytics.totalProcurementBarang
          )} | Jasa: ${formatRupiah(analytics.totalProcurementJasa)}</td>
        </tr>
      </table>

      <!-- 4. TIME LOGS, PROGRESS 100%, CASH FLOW & DOKUMENTASI -->
      <table>
        <tr>
          <td colspan="9" style="background:#1e293b; color:#ffffff; font-weight:bold; padding:8px;">
            4. TIME LOGS / TIMELINE PENGERJAAN, PROGRESS (%), CASH FLOW KELUAR &amp; DOKUMENTASI
          </td>
        </tr>
        <tr style="background:#e2e8f0; font-weight:bold;">
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">Periode</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">Rentang Tanggal</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">Aktivitas Pengerjaan</td>
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:right;">Rencana (%)</td>
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:right;">Progress (%)</td>
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:right;">Kumulatif (%)</td>
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:right;">Cost Keluar (Rp)</td>
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:right;">Kumulatif Cost (Rp)</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">Dokumentasi Progress</td>
        </tr>
        ${timeLogRowsHtml}
      </table>

      <!-- 5. BAST & PENAGIHAN INVOICE ADMIN -->
      <table>
        <tr>
          <td colspan="4" style="background:#1e293b; color:#ffffff; font-weight:bold; padding:8px;">
            5. PENYERAHAN BAST &amp; PENERUSAN KE BAGIAN ADMIN UNTUK INVOICE / PENAGIHAN
          </td>
        </tr>
        <tr>
          <td style="border:1px solid #cbd5e1; padding:6px; background:#f8fafc; font-weight:bold;">Nomor &amp; Tanggal BAST</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">${bast.bastNumber || '-'} (${bast.bastDate || '-'})</td>
          <td style="border:1px solid #cbd5e1; padding:6px; background:#f8fafc; font-weight:bold;">Status Kirim ke Admin</td>
          <td style="border:1px solid #cbd5e1; padding:6px; font-weight:bold; color:#047857;">${
            bast.sentToAdminStatus
          } (Penerima: ${bast.adminPicName || '-'})</td>
        </tr>
        <tr>
          <td style="border:1px solid #cbd5e1; padding:6px; background:#f8fafc; font-weight:bold;">Nomor Invoice &amp; Faktur Pajak</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">${bast.invoiceNumber || '-'} | FP: ${
    bast.taxInvoiceNumber || '-'
  }</td>
          <td style="border:1px solid #cbd5e1; padding:6px; background:#f8fafc; font-weight:bold;">Nominal Tagihan &amp; Status Bayar</td>
          <td style="border:1px solid #cbd5e1; padding:6px; font-weight:bold;">${formatRupiah(
            bast.invoiceAmount
          )} — [${bast.paymentStatus}]</td>
        </tr>
        <tr>
          <td style="border:1px solid #cbd5e1; padding:6px; background:#f8fafc; font-weight:bold;">Kelengkapan Dokumen Tagihan</td>
          <td colspan="3" style="border:1px solid #cbd5e1; padding:6px;">${
            (bast.includedDocuments || []).join(', ') || '-'
          }${bast.adminNotes ? ` — Catatan: ${bast.adminNotes}` : ''}</td>
        </tr>
      </table>

      <!-- 6. KESIMPULAN AKHIR KURVA S: COMPLETION 100% & UNTUNG / RUGI -->
      <table>
        <tr>
          <td colspan="4" style="background:#0f172a; color:#ffffff; font-weight:bold; padding:10px; font-size:12pt;">
            6. KESIMPULAN AKHIR KURVA S — STATUS COMPLETION &amp; EVALUASI UNTUNG / RUGI
          </td>
        </tr>
        <tr>
          <td style="border:1px solid #cbd5e1; padding:8px; background:#f8fafc; font-weight:bold;">Status Completion Project</td>
          <td style="border:1px solid #cbd5e1; padding:8px; font-weight:bold; color:${
            analytics.isCompleted ? '#047857' : '#b45309'
          };">
            ${
              analytics.isCompleted
                ? '100% COMPLETED (SELESAI PENUH)'
                : `SEDANG BERJALAN (${analytics.totalActualPct.toFixed(1)}%)`
            }
          </td>
          <td style="border:1px solid #cbd5e1; padding:8px; background:#f8fafc; font-weight:bold;">Total Cost / Cash Flow Keluar</td>
          <td style="border:1px solid #cbd5e1; padding:8px; font-weight:bold; color:#be123c;">${formatRupiah(
            analytics.totalActualCost
          )}</td>
        </tr>
        <tr>
          <td style="border:1px solid #cbd5e1; padding:8px; background:#f8fafc; font-weight:bold;">Status Finansial Akhir</td>
          <td colspan="3" style="border:1px solid #cbd5e1; padding:10px; font-size:13pt; font-weight:bold; background:${
            isProfit ? '#d1fae5' : isLoss ? '#ffe4e6' : '#f1f5f9'
          }; color:${isProfit ? '#065f46' : isLoss ? '#9f1239' : '#1e293b'};">
            PROJECT ${analytics.financialStatus}: ${
    analytics.profitOrLossAmount >= 0 ? '+' : ''
  }${formatRupiah(analytics.profitOrLossAmount)} (${
    analytics.profitOrLossPct >= 0 ? '+' : ''
  }${analytics.profitOrLossPct.toFixed(2)}% dari Nilai Project)
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob([htmlExcel], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeCode = (project.projectCode || 'Project').replace(/[^a-zA-Z0-9_-]/g, '_');
  a.download = `Laporan_Project_${safeCode}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
