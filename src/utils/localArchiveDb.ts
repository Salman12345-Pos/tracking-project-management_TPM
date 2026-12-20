import { CDWProject } from '../types';

const IDB_NAME = 'CDW_Archive_Database_v1';
const IDB_STORE = 'projects_store';
const LS_FALLBACK_KEY = 'cdw_project_tracking_archive_v3';

export interface DatabaseSyncStatus {
  engine: string;
  filePath: string;
  lastSavedAt: string | null;
  isSyncedToDisk: boolean;
}

function openIndexedDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB tidak tersedia'));
      return;
    }
    const request = window.indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveToIndexedDB(projects: CDWProject[]): Promise<void> {
  try {
    const db = await openIndexedDB();
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    store.clear();
    for (const p of projects) {
      store.put(p);
    }
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (e) {
    // Fallback ke localStorage
  }
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(projects));
  } catch (e) {
    // Ignore quota errors if photos are large
  }
}

export async function loadFromIndexedDB(): Promise<CDWProject[] | null> {
  try {
    const db = await openIndexedDB();
    const tx = db.transaction(IDB_STORE, 'readonly');
    const store = tx.objectStore(IDB_STORE);
    const req = store.getAll();
    const result = await new Promise<CDWProject[]>((resolve, reject) => {
      req.onsuccess = () => resolve(req.result as CDWProject[]);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (Array.isArray(result) && result.length > 0) {
      return result;
    }
  } catch (e) {
    // Fallback
  }

  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    // Ignore
  }
  return null;
}

/**
 * Load arsip seluruh proyek dari File Database Lokal (database/cdw_projects_archive.json)
 * atau IndexedDB jika berjalan secara statis.
 */
export async function loadProjectsFromLocalDatabase(
  defaultProjects: CDWProject[]
): Promise<{ projects: CDWProject[]; status: DatabaseSyncStatus }> {
  try {
    const res = await fetch('/api/archive-db', { method: 'GET' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.projects) && data.projects.length > 0) {
        await saveToIndexedDB(data.projects);
        return {
          projects: data.projects,
          status: {
            engine: 'Embedded File JSON DB + IndexedDB (Tanpa MySQL)',
            filePath: 'database/cdw_projects_archive.json',
            lastSavedAt: data.updatedAt || new Date().toISOString(),
            isSyncedToDisk: true,
          },
        };
      }
    }
  } catch (e) {
    // Jika server statis, lanjut ke IndexedDB
  }

  const idbProjects = await loadFromIndexedDB();
  if (idbProjects && idbProjects.length > 0) {
    const syncRes = await saveProjectsToLocalDatabase(idbProjects);
    return {
      projects: idbProjects,
      status: syncRes,
    };
  }

  const initialSync = await saveProjectsToLocalDatabase(defaultProjects);
  return {
    projects: defaultProjects,
    status: initialSync,
  };
}

/**
 * Simpan arsip seluruh proyek ke File Database Lokal (database/cdw_projects_archive.json)
 * dan IndexedDB secara otomatis.
 */
export async function saveProjectsToLocalDatabase(
  projects: CDWProject[]
): Promise<DatabaseSyncStatus> {
  await saveToIndexedDB(projects);

  try {
    const res = await fetch('/api/archive-db', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projects }),
    });
    if (res.ok) {
      const data = await res.json();
      return {
        engine: 'Embedded File JSON DB + IndexedDB (Tanpa MySQL)',
        filePath: data.dbPath || 'database/cdw_projects_archive.json',
        lastSavedAt: data.updatedAt || new Date().toISOString(),
        isSyncedToDisk: true,
      };
    }
  } catch (e) {
    // Fallback IndexedDB
  }

  return {
    engine: 'Browser IndexedDB Archive (Tanpa MySQL)',
    filePath: 'IndexedDB://CDW_Archive_Database_v1',
    lastSavedAt: new Date().toISOString(),
    isSyncedToDisk: false,
  };
}
