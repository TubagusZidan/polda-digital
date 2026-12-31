import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import type {
  CreateRegisterInput,
  OfficerProfile,
  RegisterEntry,
  UpdateRegisterInput,
} from '../types/archive';
import { recordAuditLog } from './archiveService';

const DEMO_REGISTER_KEY = 'binops_polda_banten_register_v1';
const COLLECTION_NAME = 'register_books';

type Listener = (entries: RegisterEntry[]) => void;
const registerListeners = new Set<Listener>();

function createInitialDemoRegisters(): RegisterEntry[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'reg-demo-1',
      bookCode: 'B.01',
      nomorLp: 'LP/B/112/XII/2026/SPKT.DITRESKRIMUM/POLDA BANTEN',
      terlapor: 'Sdr. R. Hidayat (dalam lidik)',
      pelapor: 'Sdr. Agus Setiawan',
      penyidik: 'AKP Budi Santoso, S.H., M.H.',
      subdit: 'Subdit III (Jatanras)',
      unit: 'Unit II',
      tanggal: '2026-12-18',
      pasal: 'Pasal 363 KUHP',
      jenisKasus: 'Pencurian (Curat / Curas / Curanmor)',
      keterangan: 'Pencurian dengan pemberatan kendaraan bermotor di wilayah Serang.',
      createdByEmail: 'petugas1.binops@poldabanten.polri.go.id',
      createdByName: 'Petugas Resmi BINOPS',
      createdByNrp: '94080512',
      createdByRank: 'BRIPKA',
      createdAt: now,
    },
    {
      id: 'reg-demo-2',
      bookCode: 'B.08',
      nomorLp: 'SP.Sidik/45/XII/2026/Ditreskrimum, 22 Des 2026',
      terlapor: 'Sdr. Hendra Wijaya',
      pelapor: 'PT. Sinar Banten Jaya',
      penyidik: 'IPTU Raka Pratama, S.Tr.K.',
      subdit: 'Subdit II (Hardabangtah)',
      unit: 'Unit I',
      tanggal: '2026-12-22',
      pasal: 'Pasal 378 jo Pasal 372 KUHP',
      jenisKasus: 'Penipuan & Penggelapan',
      keterangan: 'Tahap pemeriksaan saksi-saksi pelapor dan pengumpulan dokumen perjanjian.',
      extraFields: {
        spSidik: 'SP.Sidik/45/XII/2026/Ditreskrimum, 22 Des 2026',
        spTugas: 'Sprin.Gas/45/XII/2026/Ditreskrimum, 22 Des 2026',
        namaPangkatNrp: '1. IPTU Raka Pratama, S.Tr.K. / NRP 92040118\n2. BRIPKA Dimas Saputra / NRP 94080512',
        keperluan: 'Melakukan penyidikan tindak pidana penipuan dan penggelapan serta pemeriksaan saksi-saksi.',
        lamanyaBertugas: '14 (empat belas) hari',
        keterangan: 'Tahap pemeriksaan saksi-saksi pelapor dan pengumpulan dokumen perjanjian.',
      },
      createdByEmail: 'petugas1.binops@poldabanten.polri.go.id',
      createdByName: 'Petugas Resmi BINOPS',
      createdByNrp: '94080512',
      createdByRank: 'BRIPKA',
      createdAt: now,
    },
  ];
}

function readDemoRegisters(): RegisterEntry[] {
  const raw = localStorage.getItem(DEMO_REGISTER_KEY);
  if (!raw) {
    const seed = createInitialDemoRegisters();
    localStorage.setItem(DEMO_REGISTER_KEY, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(raw) as RegisterEntry[];
  } catch {
    const seed = createInitialDemoRegisters();
    localStorage.setItem(DEMO_REGISTER_KEY, JSON.stringify(seed));
    return seed;
  }
}

function writeDemoRegisters(entries: RegisterEntry[]): void {
  localStorage.setItem(DEMO_REGISTER_KEY, JSON.stringify(entries));
  registerListeners.forEach((cb) => cb(entries));
}

/**
 * Langganan real-time koleksi `register_books` dari Firebase Firestore (otomatis fallback lokal saat mode simulasi).
 */
export function subscribeRegisterEntries(
  onData: (entries: RegisterEntry[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const items: RegisterEntry[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<RegisterEntry, 'id'>),
        }));
        onData(items);
      },
      (error) => {
        console.error('Firestore register_books error:', error);
        onError?.(error);
      }
    );
  }

  const current = readDemoRegisters();
  onData(current);
  registerListeners.add(onData);
  return () => {
    registerListeners.delete(onData);
  };
}

/**
 * Menyimpan entri Buku Register (B.01 - B.19) secara otomatis ke Firebase Firestore.
 */
export async function createRegisterEntry(
  input: CreateRegisterInput,
  officer: OfficerProfile
): Promise<RegisterEntry> {
  const now = new Date().toISOString();
  const payload: Omit<RegisterEntry, 'id'> = {
    bookCode: input.bookCode,
    nomorLp: input.nomorLp.trim(),
    terlapor: input.terlapor.trim(),
    pelapor: input.pelapor.trim(),
    penyidik: input.penyidik.trim(),
    subdit: input.subdit.trim(),
    unit: input.unit.trim(),
    tanggal: input.tanggal,
    pasal: input.pasal.trim(),
    jenisKasus: input.jenisKasus.trim(),
    keterangan: input.keterangan.trim(),
    extraFields: input.extraFields || {},
    createdByEmail: officer.email,
    createdByName: officer.name,
    createdByNrp: officer.nrp,
    createdByRank: officer.rank,
    createdAt: now,
  };

  let created: RegisterEntry;
  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), payload);
    created = { id: docRef.id, ...payload };
  } else {
    created = {
      id: `reg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...payload,
    };
    const next = [created, ...readDemoRegisters()];
    writeDemoRegisters(next);
  }

  await recordAuditLog({
    actor: officer,
    action: 'UPLOAD',
    targetId: created.id,
    targetTitle: `Buku ${created.bookCode} — ${created.nomorLp}`,
    targetNumber: created.nomorLp,
    detail: `Menambah entri Buku Register ${created.bookCode} (${created.jenisKasus || 'Kasus'})`,
  }).catch(() => {});

  return created;
}

/**
 * Memperbarui entri Buku Register pada Firebase Firestore.
 */
export async function updateRegisterEntry(
  id: string,
  updates: UpdateRegisterInput,
  officer: OfficerProfile
): Promise<void> {
  const now = new Date().toISOString();
  const patch = {
    bookCode: updates.bookCode,
    nomorLp: updates.nomorLp.trim(),
    terlapor: updates.terlapor.trim(),
    pelapor: updates.pelapor.trim(),
    penyidik: updates.penyidik.trim(),
    subdit: updates.subdit.trim(),
    unit: updates.unit.trim(),
    tanggal: updates.tanggal,
    pasal: updates.pasal.trim(),
    jenisKasus: updates.jenisKasus.trim(),
    keterangan: updates.keterangan.trim(),
    extraFields: updates.extraFields || {},
    updatedAt: now,
    updatedByName: officer.name,
  };

  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, COLLECTION_NAME, id), patch);
  } else {
    const list = readDemoRegisters().map((item) =>
      item.id === id ? { ...item, ...patch } : item
    );
    writeDemoRegisters(list);
  }

  await recordAuditLog({
    actor: officer,
    action: 'UPDATE',
    targetId: id,
    targetTitle: `Buku ${patch.bookCode} — ${patch.nomorLp}`,
    targetNumber: patch.nomorLp,
    detail: `Memperbarui entri Buku Register ${patch.bookCode}`,
  }).catch(() => {});
}

/**
 * Menghapus entri Buku Register dari Firebase Firestore.
 */
export async function deleteRegisterEntry(
  entry: RegisterEntry,
  officer: OfficerProfile
): Promise<void> {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, COLLECTION_NAME, entry.id));
  } else {
    const next = readDemoRegisters().filter((item) => item.id !== entry.id);
    writeDemoRegisters(next);
  }

  await recordAuditLog({
    actor: officer,
    action: 'DELETE',
    targetId: entry.id,
    targetTitle: `Buku ${entry.bookCode} — ${entry.nomorLp}`,
    targetNumber: entry.nomorLp,
    detail: `Menghapus entri Buku Register ${entry.bookCode}`,
  }).catch(() => {});
}
