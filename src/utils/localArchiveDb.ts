import { Project } from '../types';

const IDB_NAME = 'Project_Tracking_Archive_DB_v1';
const IDB_STORE = 'projects_store';
const LS_FALLBACK_KEY = 'project_tracking_archive_v1';

const LEGACY_IDB_NAMES = ['CDW_Archive_Database_v1'];
const LEGACY_LS_KEYS = [
  'cdw_project_tracking_archive_v3',
  'cdw_project_tracking_scurve_v2',
  'protrack_scurve_projects_v1',
];

export interface DatabaseSyncStatus {
  engine: string;
  filePath: string;
  lastSavedAt: string | null;
  isSyncedToDisk: boolean;
}

function clearLegacyBrowserStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    for (const key of LEGACY_LS_KEYS) {
      localStorage.removeItem(key);
    }
  } catch (e) {
    // Ignore
  }
  try {
    if (window.indexedDB) {
      for (const dbName of LEGACY_IDB_NAMES) {
        window.indexedDB.deleteDatabase(dbName);
      }
    }
  } catch (e) {
    // Ignore
  }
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

export async function saveToIndexedDB(projects: Project[]): Promise<void> {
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

export async function loadFromIndexedDB(): Promise<Project[] | null> {
  try {
    const db = await openIndexedDB();
    const tx = db.transaction(IDB_STORE, 'readonly');
    const store = tx.objectStore(IDB_STORE);
    const req = store.getAll();
    const result = await new Promise<Project[]>((resolve, reject) => {
      req.onsuccess = () => resolve(req.result as Project[]);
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
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    // Ignore
  }
  return null;
}

/**
 * Load arsip seluruh proyek dari File Database Lokal (database/projects_archive.json)
 * atau IndexedDB jika berjalan secara statis.
 */
export async function loadProjectsFromLocalDatabase(
  defaultProjects: Project[]
): Promise<{ projects: Project[]; status: DatabaseSyncStatus }> {
  clearLegacyBrowserStorage();

  try {
    const res = await fetch('/api/archive-db', { method: 'GET' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.projects)) {
        await saveToIndexedDB(data.projects);
        return {
          projects: data.projects,
          status: {
            engine: 'Embedded File JSON DB + IndexedDB (Tanpa MySQL)',
            filePath: 'database/projects_archive.json',
            lastSavedAt: data.updatedAt || null,
            isSyncedToDisk: true,
          },
        };
      }
    }
  } catch (e) {
    // Jika server statis, lanjut ke IndexedDB
  }

  const idbProjects = await loadFromIndexedDB();
  if (idbProjects !== null) {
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
 * Simpan arsip seluruh proyek ke File Database Lokal (database/projects_archive.json)
 * dan IndexedDB secara otomatis.
 */
export async function saveProjectsToLocalDatabase(
  projects: Project[]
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
        filePath: data.dbPath || 'database/projects_archive.json',
        lastSavedAt: data.updatedAt || new Date().toISOString(),
        isSyncedToDisk: true,
      };
    }
  } catch (e) {
    // Fallback IndexedDB
  }

  return {
    engine: 'Browser IndexedDB Archive (Tanpa MySQL)',
    filePath: 'IndexedDB://Project_Tracking_Archive_DB_v1',
    lastSavedAt: new Date().toISOString(),
    isSyncedToDisk: false,
  };
}
