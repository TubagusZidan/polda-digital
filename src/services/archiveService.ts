import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from '../config/firebase';
import type {
  ArchiveItem,
  AuditAction,
  AuditLog,
  CreateArchiveInput,
  OfficerProfile,
  UpdateArchiveInput,
} from '../types/archive';
import { formatBytes, sanitizeFileName } from '../utils/format';
import { deleteDemoBlob, getDemoBlob, saveDemoBlob } from './demoDb';
import { createDemoSeedArchives, createDemoSeedAuditLogs } from './demoSeed';

const DEMO_ARCHIVES_KEY = 'binops_polda_banten_archives_v1';
const DEMO_LOGS_KEY = 'binops_polda_banten_audit_v1';

// In-memory pub/sub for Demo Mode so components stay reactive in real time
type Listener<T> = (data: T[]) => void;
const archiveListeners = new Set<Listener<ArchiveItem>>();
const auditListeners = new Set<Listener<AuditLog>>();

function readDemoArchives(): ArchiveItem[] {
  const raw = localStorage.getItem(DEMO_ARCHIVES_KEY);
  if (!raw) {
    const seed = createDemoSeedArchives();
    localStorage.setItem(DEMO_ARCHIVES_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(raw) as ArchiveItem[];
  } catch {
    const seed = createDemoSeedArchives();
    localStorage.setItem(DEMO_ARCHIVES_KEY, JSON.stringify(seed));
    return seed;
  }
}

function writeDemoArchives(items: ArchiveItem[]): void {
  localStorage.setItem(DEMO_ARCHIVES_KEY, JSON.stringify(items));
  archiveListeners.forEach((cb) => cb(items));
}

function readDemoLogs(): AuditLog[] {
  const raw = localStorage.getItem(DEMO_LOGS_KEY);
  if (!raw) {
    const seed = createDemoSeedAuditLogs();
    localStorage.setItem(DEMO_LOGS_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(raw) as AuditLog[];
  } catch {
    const seed = createDemoSeedAuditLogs();
    localStorage.setItem(DEMO_LOGS_KEY, JSON.stringify(seed));
    return seed;
  }
}

function writeDemoLogs(logs: AuditLog[]): void {
  localStorage.setItem(DEMO_LOGS_KEY, JSON.stringify(logs));
  auditListeners.forEach((cb) => cb(logs));
}

function genId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Track created blob URLs per archive item in demo mode so previews stay crisp
const demoUrlCache = new Map<string, string>();

export async function resolveArchiveFileUrl(item: ArchiveItem): Promise<string> {
  if (isFirebaseConfigured || !item.storagePath.startsWith('demo-blob://')) {
    return item.downloadUrl;
  }
  const cached = demoUrlCache.get(item.storagePath);
  if (cached) return cached;

  const key = item.storagePath.replace('demo-blob://', '');
  const blob = await getDemoBlob(key);
  if (!blob) return item.downloadUrl;
  const objectUrl = URL.createObjectURL(blob);
  demoUrlCache.set(item.storagePath, objectUrl);
  return objectUrl;
}

export function subscribeArchives(
  onData: (items: ArchiveItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'archives'), orderBy('uploadedAt', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const items: ArchiveItem[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ArchiveItem, 'id'>),
        }));
        onData(items);
      },
      (error) => {
        console.error('Firestore archives error:', error);
        onError?.(error);
      }
    );
  }

  // Demo mode subscription
  const current = readDemoArchives();
  onData(current);
  archiveListeners.add(onData);
  return () => {
    archiveListeners.delete(onData);
  };
}

export function subscribeAuditLogs(
  onData: (logs: AuditLog[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'), limit(200));
    return onSnapshot(
      q,
      (snapshot) => {
        const logs: AuditLog[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AuditLog, 'id'>),
        }));
        onData(logs);
      },
      (error) => {
        console.error('Firestore audit logs error:', error);
        onError?.(error);
      }
    );
  }

  const current = readDemoLogs();
  onData(current);
  auditListeners.add(onData);
  return () => {
    auditListeners.delete(onData);
  };
}

export async function recordAuditLog(params: {
  actor: OfficerProfile;
  action: AuditAction;
  detail: string;
  targetId?: string;
  targetTitle?: string;
  targetNumber?: string;
}): Promise<void> {
  const entry: Omit<AuditLog, 'id'> = {
    action: params.action,
    actorEmail: params.actor.email,
    actorName: params.actor.name,
    actorNrp: params.actor.nrp,
    actorRank: params.actor.rank,
    detail: params.detail,
    timestamp: new Date().toISOString(),
    ...(params.targetId ? { targetId: params.targetId } : {}),
    ...(params.targetTitle ? { targetTitle: params.targetTitle } : {}),
    ...(params.targetNumber ? { targetNumber: params.targetNumber } : {}),
  };

  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, 'audit_logs'), entry);
    } catch (err) {
      console.warn('Gagal menulis audit log ke Firestore:', err);
    }
    return;
  }

  const logs = readDemoLogs();
  const next: AuditLog[] = [{ id: genId('log'), ...entry }, ...logs].slice(0, 200);
  writeDemoLogs(next);
}

export async function uploadArchive(
  input: CreateArchiveInput,
  actor: OfficerProfile,
  onProgress?: (percent: number) => void
): Promise<ArchiveItem> {
  const safeName = sanitizeFileName(input.file.name);
  const uniqueFileName = `${Date.now()}_${safeName}`;
  const nowIso = new Date().toISOString();

  if (isFirebaseConfigured && db && storage) {
    const storagePath = `archives/${input.mediaType}/${uniqueFileName}`;
    const storageRef = ref(storage, storagePath);

    const downloadUrl = await new Promise<string>((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, input.file, {
        contentType: input.file.type || 'application/octet-stream',
        customMetadata: {
          archiveNumber: input.archiveNumber,
          classification: input.classification,
          uploadedByNrp: actor.nrp,
        },
      });

      task.on(
        'state_changed',
        (snap) => {
          const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
          onProgress?.(pct);
        },
        (error) => reject(error),
        async () => {
          try {
            const url = await getDownloadURL(task.snapshot.ref);
            resolve(url);
          } catch (e) {
            reject(e);
          }
        }
      );
    });

    const docMeta =
      input.mediaType === 'dokumen'
        ? {
            ...(input.subdit?.trim() ? { subdit: input.subdit.trim() } : {}),
            ...(input.unit?.trim() ? { unit: input.unit.trim() } : {}),
            ...(input.pelapor?.trim() ? { pelapor: input.pelapor.trim() } : {}),
            ...(input.tersangka?.trim() ? { tersangka: input.tersangka.trim() } : {}),
          }
        : {};

    const docData: Omit<ArchiveItem, 'id'> = {
      title: input.title.trim(),
      archiveNumber: input.archiveNumber.trim(),
      category: input.category,
      classification: input.classification,
      mediaType: input.mediaType,
      documentDate: input.documentDate,
      description: input.description.trim(),
      tags: input.tags,
      fileName: input.file.name,
      fileSize: input.file.size,
      mimeType: input.file.type || 'application/octet-stream',
      storagePath,
      downloadUrl,
      ...(input.mediaType === 'foto' ? { thumbnailUrl: downloadUrl } : {}),
      uploadedByEmail: actor.email,
      uploadedByName: actor.name,
      uploadedByNrp: actor.nrp,
      uploadedByRank: actor.rank,
      uploadedAt: nowIso,
      ...docMeta,
    };

    const docRef = await addDoc(collection(db, 'archives'), docData);
    const created: ArchiveItem = { id: docRef.id, ...docData };

    await recordAuditLog({
      actor,
      action: 'UPLOAD',
      targetId: created.id,
      targetTitle: created.title,
      targetNumber: created.archiveNumber,
      detail: `Mengunggah ${created.mediaType} (${formatBytes(created.fileSize)}) — Klasifikasi ${created.classification}`,
    });

    return created;
  }

  // Demo Mode: simpan file asli di IndexedDB + smooth progress
  onProgress?.(20);
  await new Promise((r) => setTimeout(r, 120));
  const blobKey = `${input.mediaType}/${uniqueFileName}`;
  await saveDemoBlob(blobKey, input.file);
  onProgress?.(65);
  await new Promise((r) => setTimeout(r, 140));

  const storagePath = `demo-blob://${blobKey}`;
  const objectUrl = URL.createObjectURL(input.file);
  demoUrlCache.set(storagePath, objectUrl);

  const demoDocMeta =
    input.mediaType === 'dokumen'
      ? {
          ...(input.subdit?.trim() ? { subdit: input.subdit.trim() } : {}),
          ...(input.unit?.trim() ? { unit: input.unit.trim() } : {}),
          ...(input.pelapor?.trim() ? { pelapor: input.pelapor.trim() } : {}),
          ...(input.tersangka?.trim() ? { tersangka: input.tersangka.trim() } : {}),
        }
      : {};

  const created: ArchiveItem = {
    id: genId('arc'),
    title: input.title.trim(),
    archiveNumber: input.archiveNumber.trim(),
    category: input.category,
    classification: input.classification,
    mediaType: input.mediaType,
    documentDate: input.documentDate,
    description: input.description.trim(),
    tags: input.tags,
    fileName: input.file.name,
    fileSize: input.file.size,
    mimeType: input.file.type || 'application/octet-stream',
    storagePath,
    downloadUrl: objectUrl,
    ...(input.mediaType === 'foto' ? { thumbnailUrl: objectUrl } : {}),
    uploadedByEmail: actor.email,
    uploadedByName: actor.name,
    uploadedByNrp: actor.nrp,
    uploadedByRank: actor.rank,
    uploadedAt: nowIso,
    ...demoDocMeta,
  };

  const current = readDemoArchives();
  writeDemoArchives([created, ...current]);
  onProgress?.(100);

  await recordAuditLog({
    actor,
    action: 'UPLOAD',
    targetId: created.id,
    targetTitle: created.title,
    targetNumber: created.archiveNumber,
    detail: `Mengunggah ${created.mediaType} (${formatBytes(created.fileSize)}) — Klasifikasi ${created.classification}`,
  });

  return created;
}

export async function updateArchiveMetadata(
  item: ArchiveItem,
  updates: UpdateArchiveInput,
  actor: OfficerProfile
): Promise<ArchiveItem> {
  const updatedAt = new Date().toISOString();
  const docMetaPatch =
    item.mediaType === 'dokumen'
      ? {
          subdit: updates.subdit?.trim() || '',
          unit: updates.unit?.trim() || '',
          pelapor: updates.pelapor?.trim() || '',
          tersangka: updates.tersangka?.trim() || '',
        }
      : {};

  const patch = {
    title: updates.title.trim(),
    archiveNumber: updates.archiveNumber.trim(),
    category: updates.category,
    classification: updates.classification,
    documentDate: updates.documentDate,
    description: updates.description.trim(),
    tags: updates.tags,
    updatedAt,
    updatedByName: actor.name,
    ...docMetaPatch,
  };

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'archives', item.id), patch);
    await recordAuditLog({
      actor,
      action: 'UPDATE',
      targetId: item.id,
      targetTitle: patch.title,
      targetNumber: patch.archiveNumber,
      detail: `Memperbarui metadata arsip — Klasifikasi ${patch.classification}`,
    });
    return { ...item, ...patch };
  }

  const current = readDemoArchives();
  const next = current.map((a) => (a.id === item.id ? { ...a, ...patch } : a));
  writeDemoArchives(next);

  await recordAuditLog({
    actor,
    action: 'UPDATE',
    targetId: item.id,
    targetTitle: patch.title,
    targetNumber: patch.archiveNumber,
    detail: `Memperbarui metadata arsip — Klasifikasi ${patch.classification}`,
  });

  return { ...item, ...patch };
}

export async function deleteArchiveItem(item: ArchiveItem, actor: OfficerProfile): Promise<void> {
  if (isFirebaseConfigured && db && storage) {
    if (item.storagePath && item.storagePath.startsWith('archives/')) {
      try {
        await deleteObject(ref(storage, item.storagePath));
      } catch (err) {
        console.warn('File di Storage tidak ditemukan / sudah terhapus:', err);
      }
    }
    await deleteDoc(doc(db, 'archives', item.id));
    await recordAuditLog({
      actor,
      action: 'DELETE',
      targetId: item.id,
      targetTitle: item.title,
      targetNumber: item.archiveNumber,
      detail: `Menghapus arsip ${item.mediaType} (${item.fileName})`,
    });
    return;
  }

  if (item.storagePath.startsWith('demo-blob://')) {
    const key = item.storagePath.replace('demo-blob://', '');
    await deleteDemoBlob(key).catch(() => {});
    const cached = demoUrlCache.get(item.storagePath);
    if (cached) {
      URL.revokeObjectURL(cached);
      demoUrlCache.delete(item.storagePath);
    }
  }

  const current = readDemoArchives();
  writeDemoArchives(current.filter((a) => a.id !== item.id));

  await recordAuditLog({
    actor,
    action: 'DELETE',
    targetId: item.id,
    targetTitle: item.title,
    targetNumber: item.archiveNumber,
    detail: `Menghapus arsip ${item.mediaType} (${item.fileName})`,
  });
}

export function resetDemoData(): void {
  localStorage.removeItem(DEMO_ARCHIVES_KEY);
  localStorage.removeItem(DEMO_LOGS_KEY);
  archiveListeners.forEach((cb) => cb(readDemoArchives()));
  auditListeners.forEach((cb) => cb(readDemoLogs()));
}
