import { Project } from '../types';

export const INITIAL_PROJECTS: Project[] = [];

export function createEmptyProject(): Project {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);

  return {
    id: `prj-${Date.now()}`,
    projectCode: '',
    projectName: '',
    pmName: '',
    pmRole: '',
    picName: '',
    picRole: '',
    adminName: '',
    clientName: '',
    startDate: today,
    targetEndDate: '',
    projectValue: 0,
    costMode: 'cashflow_includes_procurement',
    isArchived: false,
    updatedAt: now.toISOString(),
    preparations: [],
    procurements: [],
    timeLogs: [],
    bastAndBilling: {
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
    },
  };
}
