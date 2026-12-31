import type {
  ArchiveCategory,
  ClassificationLevel,
  MediaType,
  RegisterBookCode,
} from '../types/archive';

export const INSTITUTION = {
  appName: 'Elektronik Management Arsip',
  appFullName: 'Elektronik Management Arsip Bagbinopsnal Ditreskrimum Polda Banten',
  subUnit: 'Bagbinopsnal',
  directorate: 'Ditreskrimum',
  polda: 'Polda Banten',
  agency: 'Kepolisian Negara Republik Indonesia',
  location: 'Serang, Banten',
  maxOfficers: 1,
};

export const ARCHIVE_CATEGORIES: ArchiveCategory[] = [
  'Laporan Polisi (LP)',
  'Surat Masuk / Keluar',
  'Gakkum & Penyidikan',
  'Analisis & Evaluasi',
  'Opsnal & Rencana Giat',
  'Renmin & Administrasi',
  'Dokumentasi Kegiatan',
];

export const SUBDIT_OPTIONS: string[] = [
  'Bag Binops',
  'Subdit I (Kamneg)',
  'Subdit II (Hardabangtah)',
  'Subdit III (Jatanras)',
  'Subdit IV (Renakta)',
  'Sikorwas PPNS',
  'Subbag Renmin',
  'Lainnya',
];

export const UNIT_SUGGESTIONS: string[] = [
  'Unit I',
  'Unit II',
  'Unit III',
  'Unit IV',
  'Unit V',
  'Unit Opsnal',
  'Staf Binops',
  'Staf Renmin',
];

export const CLASSIFICATION_META: Record<
  ClassificationLevel,
  {
    label: string;
    shortDesc: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    dotClass: string;
  }
> = {
  BIASA: {
    label: 'BIASA',
    shortDesc: 'Arsip dinas rutin internal ruangan BINOPS',
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-700',
    borderClass: 'border-slate-200',
    dotClass: 'bg-slate-500',
  },
  TERBATAS: {
    label: 'TERBATAS',
    shortDesc: 'Hanya untuk petugas resmi ruangan BINOPS',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    borderClass: 'border-amber-200',
    dotClass: 'bg-amber-500',
  },
  RAHASIA: {
    label: 'RAHASIA',
    shortDesc: 'Dokumen / perkara sensitif, akses diaudit ketat',
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-800',
    borderClass: 'border-rose-200',
    dotClass: 'bg-rose-600',
  },
};

export const MEDIA_TYPE_META: Record<
  MediaType,
  {
    label: string;
    pluralLabel: string;
    badgeClass: string;
    accentColor: string;
    maxBytes: number;
    maxLabel: string;
  }
> = {
  dokumen: {
    label: 'Dokumen',
    pluralLabel: 'Dokumen & Surat',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    accentColor: '#1E40AF',
    maxBytes: 25 * 1024 * 1024,
    maxLabel: '25 MB',
  },
  foto: {
    label: 'Foto',
    pluralLabel: 'Foto Dokumentasi',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    accentColor: '#0F766E',
    maxBytes: 25 * 1024 * 1024,
    maxLabel: '25 MB',
  },
  video: {
    label: 'Video',
    pluralLabel: 'Video Rekaman',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentColor: '#4338CA',
    maxBytes: 100 * 1024 * 1024,
    maxLabel: '100 MB',
  },
  file: {
    label: 'File Lainnya',
    pluralLabel: 'Berkas Arsip Lain',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    accentColor: '#B45309',
    maxBytes: 25 * 1024 * 1024,
    maxLabel: '25 MB',
  },
};

export const ACCEPTED_FILE_EXTENSIONS =
  '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.mov,.mkv,.zip,.rar,.7z';

export const REGISTER_BOOKS: Array<{ code: RegisterBookCode; title: string }> = [
  { code: 'B.01', title: 'LAPORAN POLISI' },
  { code: 'B.02', title: 'MEMENUHI UNSUR PIDANA' },
  { code: 'B.03', title: 'SPDP' },
  { code: 'B.04', title: 'PANGGILAN' },
  { code: 'B.05', title: 'PENANGKAPAN' },
  { code: 'B.06', title: 'PENGGELEDAHAN' },
  { code: 'B.07', title: 'PENYITAAN' },
  { code: 'B.08', title: 'SP SIDIK DAN GAS' },
  { code: 'B.08.A', title: 'SP LIDIK DAN GAS' },
  { code: 'B.09', title: 'PENAHANAN' },
  { code: 'B.10', title: 'BERKAS PERKARA' },
  { code: 'B.11', title: 'BERKAS PERKARA PPNS' },
  { code: 'B.12', title: 'PENGIRIMAN BERKAS PERKARA' },
  { code: 'B.13', title: 'SURAT TANDA PENERIMAAN (STP)' },
  { code: 'B.14', title: 'BARANG TEMUAN' },
  { code: 'B.15', title: 'DPO / DPB' },
  { code: 'B.16', title: 'VISUM' },
  { code: 'B.17', title: 'EKSPEDISI BERKAS PERKARA' },
  { code: 'B.18', title: 'SP2HP' },
  { code: 'B.19', title: 'RESTORATIF JUSTICE' },
];

export const JENIS_KASUS_OPTIONS: string[] = [
  'Pencurian (Curat / Curas / Curanmor)',
  'Penipuan & Penggelapan',
  'Penganiayaan / Pengeroyokan',
  'Pembunuhan',
  'Pemalsuan Surat / Dokumen',
  'Pertanahan / Penyerobotan',
  'Perdagangan Orang (TPPO) & Asusila',
  'Kekerasan Terhadap Perempuan & Anak',
  'Kejahatan Jabatan / Kamneg',
  'Senjata Api / Bahan Peledak',
  'Perjudian',
  'Lainnya',
];
