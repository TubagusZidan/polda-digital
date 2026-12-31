export type MediaType = 'dokumen' | 'foto' | 'video' | 'file';

export type ClassificationLevel = 'BIASA' | 'TERBATAS' | 'RAHASIA';

export type ArchiveCategory =
  | 'Laporan Polisi (LP)'
  | 'Surat Masuk / Keluar'
  | 'Gakkum & Penyidikan'
  | 'Analisis & Evaluasi'
  | 'Opsnal & Rencana Giat'
  | 'Renmin & Administrasi'
  | 'Dokumentasi Kegiatan';

export interface OfficerProfile {
  id: 'officer-1' | 'officer-2';
  slotNumber: 1 | 2;
  email: string;
  name: string;
  nrp: string;
  rank: string;
  role: string;
  unit: string;
  initials: string;
}

export interface ArchiveItem {
  id: string;
  title: string;
  archiveNumber: string;
  category: ArchiveCategory;
  classification: ClassificationLevel;
  mediaType: MediaType;
  documentDate: string; // YYYY-MM-DD
  description: string;
  tags: string[];
  fileName: string;
  fileSize: number; // bytes
  mimeType: string;
  storagePath: string;
  downloadUrl: string;
  thumbnailUrl?: string;
  uploadedByEmail: string;
  uploadedByName: string;
  uploadedByNrp: string;
  uploadedByRank: string;
  uploadedAt: string; // ISO string
  updatedAt?: string; // ISO string
  updatedByName?: string;
  // Atribut tambahan khusus Surat & Dokumen (mediaType === 'dokumen')
  subdit?: string;
  unit?: string;
  pelapor?: string;
  tersangka?: string;
  isDemoSample?: boolean;
}

export interface CreateArchiveInput {
  file: File;
  title: string;
  archiveNumber: string;
  category: ArchiveCategory;
  classification: ClassificationLevel;
  documentDate: string;
  description: string;
  tags: string[];
  mediaType: MediaType;
  subdit?: string;
  unit?: string;
  pelapor?: string;
  tersangka?: string;
}

export interface UpdateArchiveInput {
  title: string;
  archiveNumber: string;
  category: ArchiveCategory;
  classification: ClassificationLevel;
  documentDate: string;
  description: string;
  tags: string[];
  subdit?: string;
  unit?: string;
  pelapor?: string;
  tersangka?: string;
}

export type AuditAction = 'LOGIN' | 'LOGOUT' | 'UPLOAD' | 'UPDATE' | 'DELETE' | 'DOWNLOAD' | 'VIEW';

export interface AuditLog {
  id: string;
  action: AuditAction;
  actorEmail: string;
  actorName: string;
  actorNrp: string;
  actorRank: string;
  targetTitle?: string;
  targetId?: string;
  targetNumber?: string;
  detail: string;
  timestamp: string; // ISO string
}

export type ViewRoute =
  | 'dashboard'
  | 'register'
  | 'all'
  | 'dokumen'
  | 'foto'
  | 'video'
  | 'rahasia'
  | 'audit'
  | 'settings';

export type RegisterBookCode =
  | 'B.01'
  | 'B.02'
  | 'B.03'
  | 'B.04'
  | 'B.05'
  | 'B.06'
  | 'B.07'
  | 'B.08'
  | 'B.08.A'
  | 'B.09'
  | 'B.10'
  | 'B.11'
  | 'B.12'
  | 'B.13'
  | 'B.14'
  | 'B.15'
  | 'B.16'
  | 'B.17'
  | 'B.18'
  | 'B.19';

export interface RegisterEntry {
  id: string;
  bookCode: RegisterBookCode;
  nomorLp: string;
  terlapor: string;
  pelapor: string;
  penyidik: string;
  subdit: string;
  unit: string;
  tanggal: string; // YYYY-MM-DD
  pasal: string;
  jenisKasus: string;
  keterangan: string;
  /** Kolom khusus per buku register (mis. B.08, dll.) */
  extraFields?: Record<string, string>;
  createdByEmail: string;
  createdByName: string;
  createdByNrp: string;
  createdByRank: string;
  createdAt: string; // ISO string
  updatedAt?: string;
  updatedByName?: string;
}

export interface CreateRegisterInput {
  bookCode: RegisterBookCode;
  nomorLp: string;
  terlapor: string;
  pelapor: string;
  penyidik: string;
  subdit: string;
  unit: string;
  tanggal: string;
  pasal: string;
  jenisKasus: string;
  keterangan: string;
  extraFields?: Record<string, string>;
}

export type UpdateRegisterInput = CreateRegisterInput;
