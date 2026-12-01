// Small promise wrapper around IndexedDB. Stores photos (as Blobs), pending
// requests, history, saved advice, notifications and cached API responses.
import type { AppNotification, Assessment, SavedAdvice } from '../types';

const DB_NAME = 'fasaldoc';
const DB_VERSION = 1;

type StoreName = 'assessments' | 'advice' | 'notifications' | 'kv';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('IndexedDB not supported'));
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('assessments')) {
        const s = db.createObjectStore('assessments', { keyPath: 'id' });
        s.createIndex('status', 'status');
        s.createIndex('createdAt', 'createdAt');
      }
      if (!db.objectStoreNames.contains('advice')) db.createObjectStore('advice', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('notifications')) db.createObjectStore('notifications', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
  });
  return dbPromise;
}

function run<T>(store: StoreName, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(store, mode);
        const req = fn(tx.objectStore(store));
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      }),
  );
}

// ---- change notifications so screens refresh after background updates ----
const listeners = new Set<() => void>();
export function onDbChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit() {
  listeners.forEach((fn) => fn());
}

// ---- assessments ----
export async function putAssessment(a: Assessment): Promise<void> {
  await run('assessments', 'readwrite', (s) => s.put(a));
  emit();
}
export function getAssessment(id: string): Promise<Assessment | undefined> {
  return run('assessments', 'readonly', (s) => s.get(id) as IDBRequest<Assessment | undefined>);
}
export async function listAssessments(): Promise<Assessment[]> {
  const all = await run('assessments', 'readonly', (s) => s.getAll() as IDBRequest<Assessment[]>);
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export async function deleteAssessment(id: string): Promise<void> {
  await run('assessments', 'readwrite', (s) => s.delete(id));
  emit();
}

// ---- saved advice ----
export async function putAdvice(a: SavedAdvice): Promise<void> {
  await run('advice', 'readwrite', (s) => s.put(a));
  emit();
}
export async function listAdvice(): Promise<SavedAdvice[]> {
  const all = await run('advice', 'readonly', (s) => s.getAll() as IDBRequest<SavedAdvice[]>);
  return all.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}
export async function deleteAdvice(id: string): Promise<void> {
  await run('advice', 'readwrite', (s) => s.delete(id));
  emit();
}

// ---- notifications ----
export async function putNotification(n: AppNotification, keepReadState = true): Promise<void> {
  if (keepReadState) {
    const existing = await run('notifications', 'readonly', (s) => s.get(n.id) as IDBRequest<AppNotification | undefined>);
    if (existing) return; // already generated; do not reset read status or duplicate
  }
  await run('notifications', 'readwrite', (s) => s.put(n));
  emit();
}
export async function listNotifications(): Promise<AppNotification[]> {
  const all = await run('notifications', 'readonly', (s) => s.getAll() as IDBRequest<AppNotification[]>);
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export async function markNotificationsRead(ids: string[]): Promise<void> {
  const all = await listNotifications();
  await Promise.all(
    all.filter((n) => ids.includes(n.id) && !n.read).map((n) => run('notifications', 'readwrite', (s) => s.put({ ...n, read: true }))),
  );
  emit();
}

// ---- key/value cache (weather, sync metadata) ----
export function kvGet<T>(key: string): Promise<T | undefined> {
  return run('kv', 'readonly', (s) => s.get(key) as IDBRequest<T | undefined>);
}
export async function kvSet<T>(key: string, value: T): Promise<void> {
  await run('kv', 'readwrite', (s) => s.put(value as unknown as object, key));
  emit();
}
export async function kvKeys(): Promise<string[]> {
  const keys = await run('kv', 'readonly', (s) => s.getAllKeys());
  return keys.map(String);
}

export async function clearHistory(): Promise<void> {
  await run('assessments', 'readwrite', (s) => s.clear());
  await run('advice', 'readwrite', (s) => s.clear());
  emit();
}

export function newId(prefix: string): string {
  const rand = crypto.getRandomValues(new Uint32Array(2));
  return `${prefix}-${Date.now().toString(36)}-${rand[0].toString(36)}${rand[1].toString(36)}`;
}
