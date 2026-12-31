import type { MediaType } from '../types/archive';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exp);
  return `${value >= 10 || exp === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[exp]}`;
}

export function formatDateID(isoOrDate: string): string {
  if (!isoOrDate) return '-';
  const date = new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTimeID(iso: string): string {
  if (!iso) return '-';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeTimeID(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return formatDateID(iso);
}

export function detectMediaType(file: File | { name: string; type: string }): MediaType {
  const mime = (file.type || '').toLowerCase();
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  if (mime.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg'].includes(ext)) {
    return 'foto';
  }
  if (mime.startsWith('video/') || ['mp4', 'webm', 'mov', 'mkv', 'avi', 'm4v'].includes(ext)) {
    return 'video';
  }
  if (
    mime === 'application/pdf' ||
    mime.includes('word') ||
    mime.includes('document') ||
    mime.includes('sheet') ||
    mime.includes('excel') ||
    mime.includes('presentation') ||
    mime.includes('powerpoint') ||
    mime === 'text/plain' ||
    mime === 'text/csv' ||
    ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'rtf'].includes(ext)
  ) {
    return 'dokumen';
  }
  return 'file';
}

export function getFileExtension(fileName: string): string {
  const parts = fileName.split('.');
  if (parts.length < 2) return 'FILE';
  return parts.pop()!.toUpperCase().slice(0, 6);
}

export function sanitizeFileName(fileName: string): string {
  return fileName
    .trim()
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 120);
}

export function exportArchivesToCsv<
  T extends {
    archiveNumber: string;
    title: string;
    mediaType: string;
    category: string;
    classification: string;
    documentDate: string;
    fileName: string;
    fileSize: number;
    uploadedByName: string;
    uploadedByNrp: string;
    uploadedAt: string;
    description: string;
    subdit?: string;
    unit?: string;
    pelapor?: string;
    tersangka?: string;
  },
>(items: T[], filename = 'rekap-arsip-binops-polda-banten.csv'): void {
  const headers = [
    'Nomor Arsip / LP',
    'Judul Arsip',
    'Jenis Media',
    'Kategori',
    'Klasifikasi',
    'Tanggal Dokumen',
    'Subdit',
    'Unit',
    'Pelapor',
    'Tersangka',
    'Nama File',
    'Ukuran (Bytes)',
    'Pengunggah',
    'NRP',
    'Waktu Unggah',
    'Keterangan',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = items.map((item) =>
    [
      item.archiveNumber,
      item.title,
      item.mediaType.toUpperCase(),
      item.category,
      item.classification,
      item.documentDate,
      item.subdit || '',
      item.unit || '',
      item.pelapor || '',
      item.tersangka || '',
      item.fileName,
      item.fileSize,
      item.uploadedByName,
      item.uploadedByNrp,
      item.uploadedAt,
      item.description,
    ]
      .map(escapeCsv)
      .join(',')
  );

  // Add UTF-8 BOM so Microsoft Excel reads Indonesian characters properly
  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
