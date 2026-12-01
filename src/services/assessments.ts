// Photo-assessment workflow: offline queue, optional real diagnosis service,
// honest "no service" state and clearly-labelled demonstration cases.
import type { Assessment, CropId, Localized } from '../types';
import { getCondition } from '../data/conditions';
import { getCrop } from '../data/crops';
import { translate } from '../locales';
import { getAssessment, kvSet, listAssessments, newId, putAssessment, putNotification } from './db';

declare global {
  interface ImportMeta {
    env: { DIAGNOSIS_ENDPOINT: string };
  }
}

/** URL of a server-side diagnosis endpoint (holds any API keys). Empty = not configured. */
export const DIAGNOSIS_ENDPOINT: string = import.meta.env.DIAGNOSIS_ENDPOINT;

export function diagnosisConfigured(): boolean {
  return Boolean(DIAGNOSIS_ENDPOINT);
}

interface DiagnosisResponse {
  conditionId?: string;
  explanation?: Localized;
}

async function callDiagnosisService(a: Assessment): Promise<DiagnosisResponse> {
  const body = new FormData();
  body.append('cropId', a.cropId);
  if (a.image instanceof Blob) body.append('image', a.image, `${a.id}.jpg`);
  const res = await fetch(DIAGNOSIS_ENDPOINT, { method: 'POST', body });
  if (!res.ok) throw new Error(`Diagnosis service error ${res.status}`);
  return (await res.json()) as DiagnosisResponse;
}

/** Process one record according to connectivity and configuration. */
async function process(a: Assessment): Promise<Assessment> {
  if (!navigator.onLine) {
    const next: Assessment = { ...a, status: 'pending', pendingReason: 'offline', updatedAt: new Date().toISOString() };
    await putAssessment(next);
    return next;
  }
  if (!diagnosisConfigured()) {
    const next: Assessment = { ...a, status: 'pending', pendingReason: 'no_service', updatedAt: new Date().toISOString() };
    await putAssessment(next);
    return next;
  }
  await putAssessment({ ...a, status: 'processing', pendingReason: undefined });
  try {
    const r = await callDiagnosisService(a);
    const cond = getCondition(r.conditionId);
    const next: Assessment = {
      ...a,
      status: 'completed',
      pendingReason: undefined,
      possibleCondition: cond?.id,
      symptoms: cond?.symptoms,
      explanation: r.explanation,
      treatment: cond?.id,
      prevention: cond?.cropId,
      source: cond?.sources,
      updatedAt: new Date().toISOString(),
    };
    await putAssessment(next);
    return next;
  } catch (e) {
    const next: Assessment = { ...a, status: 'failed', errorMessage: (e as Error).message, updatedAt: new Date().toISOString() };
    await putAssessment(next);
    return next;
  }
}

/**
 * Save a farmer's photo. The id is created when the photo is chosen, so
 * pressing submit twice cannot create duplicate records.
 */
export async function submitPhoto(input: { id: string; cropId: CropId; image: Blob; thumbnail: Blob }): Promise<{ record: Assessment; duplicate: boolean }> {
  const existing = await getAssessment(input.id);
  if (existing) return { record: existing, duplicate: true };
  const base: Assessment = {
    id: input.id,
    cropId: input.cropId,
    image: input.image,
    thumbnail: input.thumbnail,
    createdAt: new Date().toISOString(),
    status: 'pending',
    isDemo: false,
  };
  await putAssessment(base);
  const record = await process(base);
  if (record.pendingReason === 'offline') {
    const crop = getCrop(record.cropId)!;
    await putNotification({
      id: `sync-saved-${record.id}`,
      kind: 'sync',
      severity: 'info',
      title: { en: translate('en', 'notifications.savedOfflineTitle'), ur: translate('ur', 'notifications.savedOfflineTitle') },
      description: {
        en: translate('en', 'notifications.savedOfflineBody', { crop: crop.localizedName.en }),
        ur: translate('ur', 'notifications.savedOfflineBody', { crop: crop.localizedName.ur }),
      },
      createdAt: new Date().toISOString(),
      read: false,
      link: '/history',
    });
  }
  return { record, duplicate: false };
}

export async function retryAssessment(id: string): Promise<Assessment | undefined> {
  const a = await getAssessment(id);
  if (!a || a.isDemo || a.status === 'completed') return a;
  return process(a);
}

/** Create a clearly-labelled demonstration record from the knowledge base. */
export async function createDemoAssessment(conditionId: string): Promise<Assessment> {
  const cond = getCondition(conditionId);
  if (!cond?.demo) throw new Error('Unknown demo case');
  const record: Assessment = {
    id: newId('demo'),
    cropId: cond.cropId,
    image: cond.demo.image,
    thumbnail: cond.demo.image,
    createdAt: new Date().toISOString(),
    status: 'demo',
    possibleCondition: cond.id,
    symptoms: cond.symptoms,
    explanation: cond.demo.explanation,
    treatment: cond.id,
    prevention: cond.cropId,
    source: cond.sources,
    isDemo: true,
  };
  return record; // saved only when the user taps "Save result"
}

let syncing = false;

/** Retry every record waiting for connectivity. Called when the device comes back online. */
export async function syncPending(): Promise<number> {
  if (syncing || !navigator.onLine) return 0;
  syncing = true;
  try {
    const pending = (await listAssessments()).filter((a) => a.status === 'pending' && a.pendingReason === 'offline');
    for (const a of pending) await process(a);
    await kvSet('sync:last', new Date().toISOString());
    if (pending.length) {
      await putNotification({
        id: `sync-done-${Date.now()}`,
        kind: 'sync',
        severity: 'info',
        title: { en: translate('en', 'notifications.syncedTitle'), ur: translate('ur', 'notifications.syncedTitle') },
        description: {
          en: translate('en', 'notifications.syncedBody', { count: pending.length }),
          ur: translate('ur', 'notifications.syncedBody', { count: pending.length }),
        },
        createdAt: new Date().toISOString(),
        read: false,
        link: '/history',
      });
    }
    return pending.length;
  } finally {
    syncing = false;
  }
}
