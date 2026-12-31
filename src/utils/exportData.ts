import { jsPDF } from 'jspdf';
import autoTable, { type RowInput } from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { getBookSchema, isGroupedSpBook } from '../config/registerSchemas';
import type { ArchiveItem, RegisterEntry } from '../types/archive';

interface TabularExportOptions {
  title: string;
  subtitle: string;
  sheetName: string;
  filename: string;
  headers: string[];
  rows: Array<Array<string | number>>;
}

/**
 * Mengekspor data tabel ke format Excel (.xlsx) dengan menjaga setiap sel teks
 * tetap persis (format `@` / string) agar Excel tidak mengubah NRP, Nomor LP, atau tanggal.
 */
export function exportTableToExcel(options: TabularExportOptions): void {
  const aoa: Array<Array<string | number>> = [options.headers, ...options.rows];
  const ws = XLSX.utils.aoa_to_sheet(aoa);

  // Paksa seluruh sel string memakai format teks '@' agar tidak berubah di Excel
  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      const cell = ws[addr];
      if (!cell) continue;
      if (typeof cell.v === 'string' || r === 0) {
        cell.t = 's';
        cell.z = '@';
      }
    }
  }

  // Hitung lebar kolom otomatis agar seluruh data terbaca jelas
  ws['!cols'] = options.headers.map((header, colIdx) => {
    let maxLen = header.length;
    for (const row of options.rows) {
      const val = String(row[colIdx] ?? '');
      if (val.length > maxLen) maxLen = val.length;
    }
    return { wch: Math.min(Math.max(maxLen + 3, 12), 45) };
  });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, options.sheetName.slice(0, 31));
  XLSX.writeFile(wb, options.filename.endsWith('.xlsx') ? options.filename : `${options.filename}.xlsx`);
}

/**
 * Mengekspor data tabel ke format PDF (A4 Landscape) tanpa memotong atau mengubah isi data.
 */
export function exportTableToPdf(options: TabularExportOptions): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(10, 22, 40);
  doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA — POLDA BANTEN', 14, 13);

  doc.setFontSize(13);
  doc.text(options.title, 14, 19.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 90, 105);
  doc.text(
    `${options.subtitle} • Diunduh: ${new Date().toLocaleString('id-ID')}`,
    14,
    25
  );

  autoTable(doc, {
    startY: 29,
    head: [options.headers],
    body: options.rows.map((r) => r.map((v) => String(v ?? ''))),
    theme: 'grid',
    styles: {
      fontSize: 7.5,
      cellPadding: 2,
      overflow: 'linebreak',
      textColor: [15, 23, 42],
      lineColor: [203, 213, 225],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [10, 22, 40],
      textColor: [232, 207, 120],
      fontStyle: 'bold',
      fontSize: 7.5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14, top: 14, bottom: 14 },
  });

  doc.save(options.filename.endsWith('.pdf') ? options.filename : `${options.filename}.pdf`);
}

const ARCHIVE_HEADERS = [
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

function mapArchivesToRows(items: ArchiveItem[]): Array<Array<string | number>> {
  return items.map((item) => [
    String(item.archiveNumber || ''),
    String(item.title || ''),
    String(item.mediaType || '').toUpperCase(),
    String(item.category || ''),
    String(item.classification || ''),
    String(item.documentDate || ''),
    String(item.subdit || ''),
    String(item.unit || ''),
    String(item.pelapor || ''),
    String(item.tersangka || ''),
    String(item.fileName || ''),
    item.fileSize ?? 0,
    String(item.uploadedByName || ''),
    String(item.uploadedByNrp || ''),
    String(item.uploadedAt || ''),
    String(item.description || ''),
  ]);
}

export function exportArchivesToExcel(items: ArchiveItem[], filename?: string): void {
  const stamp = new Date().toISOString().slice(0, 10);
  exportTableToExcel({
    title: 'REKAPITULASI ARSIP DIGITAL BINOPS DITRESKRIMUM',
    subtitle: `Total ${items.length} arsip`,
    sheetName: 'Rekap Arsip BINOPS',
    filename: filename || `rekap-arsip-binops-polda-banten-${stamp}.xlsx`,
    headers: ARCHIVE_HEADERS,
    rows: mapArchivesToRows(items),
  });
}

export function exportArchivesToPdf(items: ArchiveItem[], filename?: string): void {
  const stamp = new Date().toISOString().slice(0, 10);
  // Untuk PDF agar tetap terbaca jelas pada A4 landscape, tampilkan kolom inti lengkap tanpa pemotongan isi
  const pdfHeaders = [
    'No. Arsip / LP',
    'Judul Arsip',
    'Media',
    'Kategori',
    'Klasifikasi',
    'Tgl Dokumen',
    'Subdit / Unit',
    'Pelapor / Tersangka',
    'Nama File',
    'NRP Pengunggah',
    'Keterangan',
  ];
  const pdfRows = items.map((item) => [
    String(item.archiveNumber || ''),
    String(item.title || ''),
    String(item.mediaType || '').toUpperCase(),
    String(item.category || ''),
    String(item.classification || ''),
    String(item.documentDate || ''),
    [item.subdit, item.unit].filter(Boolean).join(' / ') || '-',
    [item.pelapor ? `P: ${item.pelapor}` : '', item.tersangka ? `T: ${item.tersangka}` : '']
      .filter(Boolean)
      .join(' | ') || '-',
    String(item.fileName || ''),
    String(item.uploadedByNrp || ''),
    String(item.description || ''),
  ]);

  exportTableToPdf({
    title: 'REKAPITULASI ARSIP DIGITAL — BINOPS DITRESKRIMUM',
    subtitle: `Total ${items.length} arsip`,
    sheetName: 'Rekap Arsip',
    filename: filename || `rekap-arsip-binops-polda-banten-${stamp}.pdf`,
    headers: pdfHeaders,
    rows: pdfRows,
  });
}

const REGISTER_HEADERS = [
  'Buku Register',
  'Nomor LP',
  'Tanggal',
  'Pelapor',
  'Terlapor',
  'Penyidik',
  'Subdit',
  'Unit',
  'Pasal',
  'Jenis Kasus',
  'Keterangan',
];

function mapRegistersToRows(entries: RegisterEntry[]): Array<Array<string | number>> {
  return entries.map((r) => [
    String(r.bookCode || ''),
    String(r.nomorLp || ''),
    String(r.tanggal || ''),
    String(r.pelapor || ''),
    String(r.terlapor || ''),
    String(r.penyidik || ''),
    String(r.subdit || ''),
    String(r.unit || ''),
    String(r.pasal || ''),
    String(r.jenisKasus || ''),
    String(r.keterangan || ''),
  ]);
}

function getRegisterExportData(entries: RegisterEntry[], bookLabel: string) {
  const schema = getBookSchema(bookLabel);
  if (schema) {
    const headers = ['No', ...schema.map((col) => (col.group ? `${col.group} — ${col.label}` : col.label))];
    const rows = entries.map((r, idx) => [
      String(idx + 1),
      ...schema.map((col) => {
        const val = r.extraFields?.[col.key];
        if (val !== undefined && val !== '') return String(val);
        if (
          col.key === 'tanggal' ||
          col.key === 'tanggalBerkasPerkara' ||
          col.key === 'tanggalPenerimaanBp' ||
          col.key === 'tanggalLp'
        ) {
          return String(r.tanggal || '');
        }
        if (col.key === 'pelaporNama') return String(r.pelapor || '');
        if (col.key === 'tersangka') return String(r.terlapor || '');
        if (col.key === 'pasalYangDilanggar') return String(r.pasal || '');
        if (col.key === 'penyidik') return String(r.penyidik || '');
        if (col.key === 'keterangan') return String(r.keterangan || '');
        if (
          col.key === 'spSidik' ||
          col.key === 'spLidik' ||
          col.key === 'nomorLp' ||
          col.key === 'noDanTanggal' ||
          col.key === 'spdp' ||
          col.key === 'noTglStp' ||
          col.key === 'pelaporNoTglLp' ||
          col.key === 'nomorTglLp' ||
          col.key === 'nomorTglBpPpns' ||
          col.key === 'nomorTglBerkasPerkara' ||
          col.key === 'laporanInfoLp'
        ) {
          return String(r.nomorLp || '');
        }
        if (col.key === 'tanggalSuratPermintaan') return String(r.tanggal || '');
        if (col.key === 'dasarPanggilan' || col.key === 'dasarPenangkapan') {
          return String(r.nomorLp || '');
        }
        return '';
      }),
    ]);
    return { headers, rows, schema };
  }
  return { headers: REGISTER_HEADERS, rows: mapRegistersToRows(entries), schema: null };
}

export function exportRegistersToExcel(
  entries: RegisterEntry[],
  bookLabel = 'all',
  filename?: string
): void {
  const stamp = new Date().toISOString().slice(0, 10);
  const { headers, rows, schema } = getRegisterExportData(entries, bookLabel);

  if (schema && bookLabel === 'B.01') {
    const row1 = [
      'No',
      'LAPORAN POLISI',
      '',
      'PELAPOR',
      '',
      '',
      '',
      'Uraian Singkat Kejadian',
      'Pasal Yang Dilanggar',
      'Tersangka',
      'Keterangan',
    ];
    const row2 = [
      '',
      'No. L.P',
      'Tanggal',
      'Nama',
      'Lk/Pr',
      'Umur',
      'Alamat',
      '',
      '',
      '',
      '',
    ];
    const aoa: Array<Array<string | number>> = [row1, row2, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } },
      { s: { r: 0, c: 1 }, e: { r: 0, c: 2 } },
      { s: { r: 0, c: 3 }, e: { r: 0, c: 6 } },
      { s: { r: 0, c: 7 }, e: { r: 1, c: 7 } },
      { s: { r: 0, c: 8 }, e: { r: 1, c: 8 } },
      { s: { r: 0, c: 9 }, e: { r: 1, c: 9 } },
      { s: { r: 0, c: 10 }, e: { r: 1, c: 10 } },
    ];

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = ws[addr];
        if (!cell) continue;
        cell.t = 's';
        cell.z = '@';
      }
    }

    ws['!cols'] = [
      { wch: 6 },
      { wch: 28 },
      { wch: 16 },
      { wch: 22 },
      { wch: 8 },
      { wch: 10 },
      { wch: 28 },
      { wch: 34 },
      { wch: 24 },
      { wch: 24 },
      { wch: 26 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Register B.01');
    XLSX.writeFile(wb, filename || `buku-register-b.01-${stamp}.xlsx`);
    return;
  }

  if (schema && bookLabel === 'B.03') {
    const row1 = [
      'No. Urut',
      'Tanggal',
      'Uraian singkat tindak pidana dari pasal pidana yang dipersangkakan',
      'No. Pol',
      '',
      'TERSANGKA',
      '',
      'Dasar Penyidikan / Penghentian Penyidikan',
      'Keterangan',
    ];
    const row2 = [
      '',
      '',
      '',
      'SPDP',
      'SPPP',
      'Identitas Tersangka',
      'Penasehat Hukum',
      '',
      '',
    ];
    const aoa: Array<Array<string | number>> = [row1, row2, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } },
      { s: { r: 0, c: 1 }, e: { r: 1, c: 1 } },
      { s: { r: 0, c: 2 }, e: { r: 1, c: 2 } },
      { s: { r: 0, c: 3 }, e: { r: 0, c: 4 } },
      { s: { r: 0, c: 5 }, e: { r: 0, c: 6 } },
      { s: { r: 0, c: 7 }, e: { r: 1, c: 7 } },
      { s: { r: 0, c: 8 }, e: { r: 1, c: 8 } },
    ];

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = ws[addr];
        if (!cell) continue;
        cell.t = 's';
        cell.z = '@';
      }
    }

    ws['!cols'] = [
      { wch: 8 },
      { wch: 14 },
      { wch: 34 },
      { wch: 26 },
      { wch: 24 },
      { wch: 28 },
      { wch: 24 },
      { wch: 32 },
      { wch: 26 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Register B.03');
    XLSX.writeFile(wb, filename || `buku-register-b.03-${stamp}.xlsx`);
    return;
  }

  if (schema && bookLabel === 'B.06') {
    const row1 = [
      'No',
      'Tanggal',
      'Nomor & Tanggal',
      '',
      'Petugas yang melaksanakan',
      'Nama Tempat / Alamat Yang digeledah',
      'Dasar Penggeledahan',
      '',
      'Keterangan',
    ];
    const row2 = [
      '',
      '',
      'Surat Permintaan Izin Penggeledahan',
      'Surat Permintaan Penggeledahan',
      '',
      '',
      'Nomor Laporan Polisi',
      'Nomor Surat Penetapan Izin Penggeledahan',
      '',
    ];
    const aoa: Array<Array<string | number>> = [row1, row2, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } },
      { s: { r: 0, c: 1 }, e: { r: 1, c: 1 } },
      { s: { r: 0, c: 2 }, e: { r: 0, c: 3 } }, // Nomor & Tanggal
      { s: { r: 0, c: 4 }, e: { r: 1, c: 4 } },
      { s: { r: 0, c: 5 }, e: { r: 1, c: 5 } },
      { s: { r: 0, c: 6 }, e: { r: 0, c: 7 } }, // Dasar Penggeledahan
      { s: { r: 0, c: 8 }, e: { r: 1, c: 8 } },
    ];

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = ws[addr];
        if (!cell) continue;
        cell.t = 's';
        cell.z = '@';
      }
    }

    ws['!cols'] = [
      { wch: 6 },
      { wch: 14 },
      { wch: 28 },
      { wch: 28 },
      { wch: 28 },
      { wch: 30 },
      { wch: 28 },
      { wch: 28 },
      { wch: 26 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Register B.06');
    XLSX.writeFile(wb, filename || `buku-register-b.06-${stamp}.xlsx`);
    return;
  }

  if (schema && bookLabel === 'B.07') {
    const row1 = [
      'No',
      'Tanggal',
      'Nomor & Tanggal',
      '',
      '',
      'Petugas yang melaksanakan',
      'Nama Tempat / Alamat Penyitaan',
      'Dasar Penyitaan',
      '',
      'Keterangan',
    ];
    const row2 = [
      '',
      '',
      'Surat Permintaan Izin / Izin Khusus Penyitaan',
      'Surat Perintah Permintaan',
      'Surat Tanda Permintaan',
      '',
      '',
      'Nomor Laporan Polisi',
      'Nomor Surat Penetapan Izin Penyitaan',
      '',
    ];
    const aoa: Array<Array<string | number>> = [row1, row2, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } },
      { s: { r: 0, c: 1 }, e: { r: 1, c: 1 } },
      { s: { r: 0, c: 2 }, e: { r: 0, c: 4 } }, // Nomor & Tanggal
      { s: { r: 0, c: 5 }, e: { r: 1, c: 5 } },
      { s: { r: 0, c: 6 }, e: { r: 1, c: 6 } },
      { s: { r: 0, c: 7 }, e: { r: 0, c: 8 } }, // Dasar Penyitaan
      { s: { r: 0, c: 9 }, e: { r: 1, c: 9 } },
    ];

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = ws[addr];
        if (!cell) continue;
        cell.t = 's';
        cell.z = '@';
      }
    }

    ws['!cols'] = [
      { wch: 6 },
      { wch: 14 },
      { wch: 28 },
      { wch: 26 },
      { wch: 26 },
      { wch: 28 },
      { wch: 30 },
      { wch: 28 },
      { wch: 28 },
      { wch: 26 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Register B.07');
    XLSX.writeFile(wb, filename || `buku-register-b.07-${stamp}.xlsx`);
    return;
  }

  if (schema && isGroupedSpBook(bookLabel)) {
    const subColLabel =
      bookLabel === 'B.08' ? 'Surat Perintah Penyidikan' : 'Surat Perintah Penyelidikan';
    const row1 = [
      'No',
      'Nomor & Tanggal',
      '',
      'NAMA, PANGKAT, & NRP',
      'KEPERLUAN',
      'LAMANYA BERTUGAS',
      'KETERANGAN',
    ];
    const row2 = ['', subColLabel, 'Surat Perintah Tugas', '', '', '', ''];
    const aoa: Array<Array<string | number>> = [row1, row2, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } }, // No
      { s: { r: 0, c: 1 }, e: { r: 0, c: 2 } }, // Nomor & Tanggal
      { s: { r: 0, c: 3 }, e: { r: 1, c: 3 } }, // NAMA, PANGKAT, & NRP
      { s: { r: 0, c: 4 }, e: { r: 1, c: 4 } }, // KEPERLUAN
      { s: { r: 0, c: 5 }, e: { r: 1, c: 5 } }, // LAMANYA BERTUGAS
      { s: { r: 0, c: 6 }, e: { r: 1, c: 6 } }, // KETERANGAN
    ];

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = ws[addr];
        if (!cell) continue;
        cell.t = 's';
        cell.z = '@';
      }
    }

    ws['!cols'] = [
      { wch: 6 },
      { wch: 32 },
      { wch: 32 },
      { wch: 34 },
      { wch: 34 },
      { wch: 24 },
      { wch: 32 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `Register ${bookLabel}`.slice(0, 31));
    XLSX.writeFile(
      wb,
      filename || `buku-register-${bookLabel.toLowerCase()}-${stamp}.xlsx`
    );
    return;
  }

  if (schema && bookLabel === 'B.09') {
    const row1 = [
      'No',
      'Nama',
      'Umur',
      '',
      'Perkara dan Pasal Yang Dilanggar',
      'Alamat',
      'Nomor Laporan Polisi (No. LP)',
      'Nomor Surat Perintah Penahanan (No. SSP)',
      'Perpanjangan Penahanan',
      '',
      'Surat Perintah Penangguhan Penahanan',
      'No. Surat Perintah Pengalihan Jenis Penahanan',
      'No. Surat Perintah Pembantaran Tahanan',
      'Nomor Surat Pengeluaran Tahanan',
      'Tindak Pidana dan Pasal yang dipersangkakan',
      'Tanggal',
      '',
      'Rumus Sidik Jari',
      'Keterangan',
    ];
    const row2 = [
      '',
      '',
      'Lk',
      'Pr',
      '',
      '',
      '',
      '',
      'No. Surat Permintaan Perpanjangan Penahanan',
      'No. Surat Perintah Perpanjangan Penahanan',
      '',
      '',
      '',
      '',
      '',
      'Masuk',
      'Keluar',
      '',
      '',
    ];
    const aoa: Array<Array<string | number>> = [row1, row2, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } },
      { s: { r: 0, c: 1 }, e: { r: 1, c: 1 } },
      { s: { r: 0, c: 2 }, e: { r: 0, c: 3 } }, // Umur
      { s: { r: 0, c: 4 }, e: { r: 1, c: 4 } },
      { s: { r: 0, c: 5 }, e: { r: 1, c: 5 } },
      { s: { r: 0, c: 6 }, e: { r: 1, c: 6 } },
      { s: { r: 0, c: 7 }, e: { r: 1, c: 7 } },
      { s: { r: 0, c: 8 }, e: { r: 0, c: 9 } }, // Perpanjangan Penahanan
      { s: { r: 0, c: 10 }, e: { r: 1, c: 10 } },
      { s: { r: 0, c: 11 }, e: { r: 1, c: 11 } },
      { s: { r: 0, c: 12 }, e: { r: 1, c: 12 } },
      { s: { r: 0, c: 13 }, e: { r: 1, c: 13 } },
      { s: { r: 0, c: 14 }, e: { r: 1, c: 14 } },
      { s: { r: 0, c: 15 }, e: { r: 0, c: 16 } }, // Tanggal
      { s: { r: 0, c: 17 }, e: { r: 1, c: 17 } },
      { s: { r: 0, c: 18 }, e: { r: 1, c: 18 } },
    ];

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = ws[addr];
        if (!cell) continue;
        cell.t = 's';
        cell.z = '@';
      }
    }

    ws['!cols'] = [
      { wch: 6 },
      { wch: 22 },
      { wch: 8 },
      { wch: 8 },
      { wch: 26 },
      { wch: 26 },
      { wch: 28 },
      { wch: 28 },
      { wch: 26 },
      { wch: 26 },
      { wch: 24 },
      { wch: 24 },
      { wch: 24 },
      { wch: 24 },
      { wch: 28 },
      { wch: 14 },
      { wch: 14 },
      { wch: 20 },
      { wch: 26 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Register B.09');
    XLSX.writeFile(wb, filename || `buku-register-b.09-${stamp}.xlsx`);
    return;
  }

  if (schema && bookLabel === 'B.10') {
    const row1 = [
      'No',
      'Tanggal Berkas Perkara',
      'Nomor & Tanggal Laporan Polisi',
      'Uraian singkat peristiwa dan Pasal yang dilanggar',
      'Nama, Tgl. Lahir / Umur, Pekerjaan dan Alamat',
      '',
      'Penyidik / Penyidik Pembantu',
    ];
    const row2 = [
      '',
      '',
      '',
      '',
      'Korban / Saksi',
      'Tersangka',
      '',
    ];
    const aoa: Array<Array<string | number>> = [row1, row2, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } },
      { s: { r: 0, c: 1 }, e: { r: 1, c: 1 } },
      { s: { r: 0, c: 2 }, e: { r: 1, c: 2 } },
      { s: { r: 0, c: 3 }, e: { r: 1, c: 3 } },
      { s: { r: 0, c: 4 }, e: { r: 0, c: 5 } }, // Nama, Tgl. Lahir / Umur, Pekerjaan dan Alamat
      { s: { r: 0, c: 6 }, e: { r: 1, c: 6 } },
    ];

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = ws[addr];
        if (!cell) continue;
        cell.t = 's';
        cell.z = '@';
      }
    }

    ws['!cols'] = [
      { wch: 6 },
      { wch: 22 },
      { wch: 30 },
      { wch: 36 },
      { wch: 32 },
      { wch: 32 },
      { wch: 28 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Register B.10');
    XLSX.writeFile(wb, filename || `buku-register-b.10-${stamp}.xlsx`);
    return;
  }

  if (schema && bookLabel === 'B.13') {
    const row1 = [
      'No',
      'Penerimaan',
      '',
      '',
      '',
      'Penitipan / Penyimpanan',
      '',
      '',
      '',
      'Pengiriman',
      '',
      '',
      '',
      'Keterangan',
    ];
    const row2 = [
      '',
      'Jenis & Jumlah Barang Bukti',
      'No. & Tanggal Surat Tanda Penerimaan',
      'Nama Tersangka',
      'Nama Pemilik',
      'Tanggal',
      'Yang Menerima Penitipan Penyimpanan',
      'Dasar Penitipan / Penyimpanan',
      'Yang Menitipkan',
      'Kepada Siapa',
      'Yang Menitipkan',
      'Tanggal',
      'Oleh Siapa',
      '',
    ];
    const aoa: Array<Array<string | number>> = [row1, row2, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } },
      { s: { r: 0, c: 1 }, e: { r: 0, c: 4 } }, // Penerimaan
      { s: { r: 0, c: 5 }, e: { r: 0, c: 8 } }, // Penitipan / Penyimpanan
      { s: { r: 0, c: 9 }, e: { r: 0, c: 12 } }, // Pengiriman
      { s: { r: 0, c: 13 }, e: { r: 1, c: 13 } },
    ];

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = ws[addr];
        if (!cell) continue;
        cell.t = 's';
        cell.z = '@';
      }
    }

    ws['!cols'] = [
      { wch: 6 },
      { wch: 28 },
      { wch: 28 },
      { wch: 22 },
      { wch: 22 },
      { wch: 16 },
      { wch: 26 },
      { wch: 26 },
      { wch: 22 },
      { wch: 22 },
      { wch: 22 },
      { wch: 16 },
      { wch: 22 },
      { wch: 26 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Register B.13');
    XLSX.writeFile(wb, filename || `buku-register-b.13-${stamp}.xlsx`);
    return;
  }

  if (schema && bookLabel === 'B.15') {
    const row1 = [
      'No',
      'Pelapor No. & Tanggal Lapor Polisi',
      'Uraian Singkat Kejadian',
      'Pasal Yang Dilanggar',
      'Ciri - ciri Identitas',
      '',
      'Keterangan',
    ];
    const row2 = [
      '',
      '',
      '',
      '',
      'Orang yang Dicari',
      'Barang yang Dicari',
      '',
    ];
    const aoa: Array<Array<string | number>> = [row1, row2, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } },
      { s: { r: 0, c: 1 }, e: { r: 1, c: 1 } },
      { s: { r: 0, c: 2 }, e: { r: 1, c: 2 } },
      { s: { r: 0, c: 3 }, e: { r: 1, c: 3 } },
      { s: { r: 0, c: 4 }, e: { r: 0, c: 5 } }, // Ciri - ciri Identitas
      { s: { r: 0, c: 6 }, e: { r: 1, c: 6 } },
    ];

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = ws[addr];
        if (!cell) continue;
        cell.t = 's';
        cell.z = '@';
      }
    }

    ws['!cols'] = [
      { wch: 6 },
      { wch: 30 },
      { wch: 34 },
      { wch: 24 },
      { wch: 30 },
      { wch: 30 },
      { wch: 28 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Register B.15');
    XLSX.writeFile(wb, filename || `buku-register-b.15-${stamp}.xlsx`);
    return;
  }

  if (schema && bookLabel === 'B.16') {
    const row1 = [
      'No',
      'Tanggal Surat Permintaan',
      'Identitas Korban',
      'No. dan Tanggal',
      'Uraian Singkat Kejadian',
      'Permintaan Pemeriksaan',
      '',
      '',
      'Keterangan',
    ];
    const row2 = [
      '',
      '',
      '',
      '',
      '',
      'Luka',
      'Korban Perkosaan / Zinah',
      'Mayat',
      '',
    ];
    const aoa: Array<Array<string | number>> = [row1, row2, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } },
      { s: { r: 0, c: 1 }, e: { r: 1, c: 1 } },
      { s: { r: 0, c: 2 }, e: { r: 1, c: 2 } },
      { s: { r: 0, c: 3 }, e: { r: 1, c: 3 } },
      { s: { r: 0, c: 4 }, e: { r: 1, c: 4 } },
      { s: { r: 0, c: 5 }, e: { r: 0, c: 7 } }, // Permintaan Pemeriksaan
      { s: { r: 0, c: 8 }, e: { r: 1, c: 8 } },
    ];

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = ws[addr];
        if (!cell) continue;
        cell.t = 's';
        cell.z = '@';
      }
    }

    ws['!cols'] = [
      { wch: 6 },
      { wch: 24 },
      { wch: 30 },
      { wch: 28 },
      { wch: 34 },
      { wch: 16 },
      { wch: 24 },
      { wch: 16 },
      { wch: 28 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Register B.16');
    XLSX.writeFile(wb, filename || `buku-register-b.16-${stamp}.xlsx`);
    return;
  }

  if (schema && bookLabel === 'B.17') {
    const row1 = [
      'No',
      'Tanggal Surat Permintaan',
      'Identitas Tersangka / Saksi',
      'No dan Tanggal',
      'Uraian Singkat Kejadian',
      'Penerimaan',
      '',
      'Keterangan',
    ];
    const row2 = ['', '', '', '', '', 'No.', 'Tgl. Surat', ''];
    const aoa: Array<Array<string | number>> = [row1, row2, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 1, c: 0 } },
      { s: { r: 0, c: 1 }, e: { r: 1, c: 1 } },
      { s: { r: 0, c: 2 }, e: { r: 1, c: 2 } },
      { s: { r: 0, c: 3 }, e: { r: 1, c: 3 } },
      { s: { r: 0, c: 4 }, e: { r: 1, c: 4 } },
      { s: { r: 0, c: 5 }, e: { r: 0, c: 6 } }, // Penerimaan
      { s: { r: 0, c: 7 }, e: { r: 1, c: 7 } },
    ];

    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let r = range.s.r; r <= range.e.r; r++) {
      for (let c = range.s.c; c <= range.e.c; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = ws[addr];
        if (!cell) continue;
        cell.t = 's';
        cell.z = '@';
      }
    }

    ws['!cols'] = [
      { wch: 6 },
      { wch: 24 },
      { wch: 30 },
      { wch: 28 },
      { wch: 34 },
      { wch: 20 },
      { wch: 18 },
      { wch: 28 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Register B.17');
    XLSX.writeFile(wb, filename || `buku-register-b.17-${stamp}.xlsx`);
    return;
  }

  exportTableToExcel({
    title: `BUKU REGISTER PERKARA (${bookLabel.toUpperCase()})`,
    subtitle: `Total ${entries.length} entri`,
    sheetName: `Register ${bookLabel.toUpperCase()}`,
    filename: filename || `buku-register-${bookLabel.toLowerCase()}-${stamp}.xlsx`,
    headers,
    rows,
  });
}

export function exportRegistersToPdf(
  entries: RegisterEntry[],
  bookLabel = 'all',
  filename?: string
): void {
  const stamp = new Date().toISOString().slice(0, 10);
  const { headers, rows, schema } = getRegisterExportData(entries, bookLabel);

  if (schema && bookLabel === 'B.01') {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(10, 22, 40);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA — POLDA BANTEN', 14, 13);

    doc.setFontSize(13);
    doc.text('BUKU REGISTER B.01 (LAPORAN POLISI)', 14, 19.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(80, 90, 105);
    doc.text(
      `Total ${entries.length} entri tercatat • Diunduh: ${new Date().toLocaleString('id-ID')}`,
      14,
      25
    );

    const b01Head: RowInput[] = [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'LAPORAN POLISI', colSpan: 2, styles: { halign: 'center' } },
        { content: 'PELAPOR', colSpan: 4, styles: { halign: 'center' } },
        { content: 'Uraian Singkat Kejadian', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Pasal Yang Dilanggar', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Tersangka', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Keterangan', rowSpan: 2, styles: { valign: 'middle' } },
      ],
      [
        { content: 'No. L.P', styles: { halign: 'center' } },
        { content: 'Tanggal', styles: { halign: 'center' } },
        { content: 'Nama', styles: { halign: 'center' } },
        { content: 'Lk/Pr', styles: { halign: 'center' } },
        { content: 'Umur', styles: { halign: 'center' } },
        { content: 'Alamat', styles: { halign: 'center' } },
      ],
    ];

    autoTable(doc, {
      startY: 29,
      head: b01Head,
      body: rows.map((r) => r.map((v) => String(v ?? ''))),
      theme: 'grid',
      styles: {
        fontSize: 7,
        cellPadding: 1.8,
        overflow: 'linebreak',
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [10, 22, 40],
        textColor: [232, 207, 120],
        fontStyle: 'bold',
        fontSize: 7,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 12, right: 12, top: 14, bottom: 14 },
    });

    doc.save(filename || `buku-register-b.01-${stamp}.pdf`);
    return;
  }

  if (schema && bookLabel === 'B.03') {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(10, 22, 40);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA — POLDA BANTEN', 14, 13);

    doc.setFontSize(13);
    doc.text('BUKU REGISTER B.03 (SPDP)', 14, 19.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(80, 90, 105);
    doc.text(
      `Total ${entries.length} entri tercatat • Diunduh: ${new Date().toLocaleString('id-ID')}`,
      14,
      25
    );

    const b03Head: RowInput[] = [
      [
        { content: 'No. Urut', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Tanggal', rowSpan: 2, styles: { valign: 'middle' } },
        {
          content: 'Uraian singkat tindak pidana dari pasal pidana yang dipersangkakan',
          rowSpan: 2,
          styles: { valign: 'middle' },
        },
        { content: 'No. Pol', colSpan: 2, styles: { halign: 'center' } },
        { content: 'TERSANGKA', colSpan: 2, styles: { halign: 'center' } },
        {
          content: 'Dasar Penyidikan / Penghentian Penyidikan',
          rowSpan: 2,
          styles: { valign: 'middle' },
        },
        { content: 'Keterangan', rowSpan: 2, styles: { valign: 'middle' } },
      ],
      [
        { content: 'SPDP', styles: { halign: 'center' } },
        { content: 'SPPP', styles: { halign: 'center' } },
        { content: 'Identitas Tersangka', styles: { halign: 'center' } },
        { content: 'Penasehat Hukum', styles: { halign: 'center' } },
      ],
    ];

    autoTable(doc, {
      startY: 29,
      head: b03Head,
      body: rows.map((r) => r.map((v) => String(v ?? ''))),
      theme: 'grid',
      styles: {
        fontSize: 7.5,
        cellPadding: 2,
        overflow: 'linebreak',
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [10, 22, 40],
        textColor: [232, 207, 120],
        fontStyle: 'bold',
        fontSize: 7.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 14, right: 14, top: 14, bottom: 14 },
    });

    doc.save(filename || `buku-register-b.03-${stamp}.pdf`);
    return;
  }

  if (schema && bookLabel === 'B.06') {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(10, 22, 40);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA — POLDA BANTEN', 14, 13);

    doc.setFontSize(13);
    doc.text('BUKU REGISTER B.06 (PENGGELEDAHAN)', 14, 19.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(80, 90, 105);
    doc.text(
      `Total ${entries.length} entri tercatat • Diunduh: ${new Date().toLocaleString('id-ID')}`,
      14,
      25
    );

    const b06Head: RowInput[] = [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Tanggal', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Nomor & Tanggal', colSpan: 2, styles: { halign: 'center' } },
        { content: 'Petugas yang melaksanakan', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Nama Tempat / Alamat Yang digeledah', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Dasar Penggeledahan', colSpan: 2, styles: { halign: 'center' } },
        { content: 'Keterangan', rowSpan: 2, styles: { valign: 'middle' } },
      ],
      [
        { content: 'Surat Permintaan Izin Penggeledahan', styles: { halign: 'center' } },
        { content: 'Surat Permintaan Penggeledahan', styles: { halign: 'center' } },
        { content: 'Nomor Laporan Polisi', styles: { halign: 'center' } },
        { content: 'Nomor Surat Penetapan Izin Penggeledahan', styles: { halign: 'center' } },
      ],
    ];

    autoTable(doc, {
      startY: 29,
      head: b06Head,
      body: rows.map((r) => r.map((v) => String(v ?? ''))),
      theme: 'grid',
      styles: {
        fontSize: 7.5,
        cellPadding: 2,
        overflow: 'linebreak',
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [10, 22, 40],
        textColor: [232, 207, 120],
        fontStyle: 'bold',
        fontSize: 7.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 14, right: 14, top: 14, bottom: 14 },
    });

    doc.save(filename || `buku-register-b.06-${stamp}.pdf`);
    return;
  }

  if (schema && bookLabel === 'B.07') {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(10, 22, 40);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA — POLDA BANTEN', 14, 13);

    doc.setFontSize(13);
    doc.text('BUKU REGISTER B.07 (PENYITAAN)', 14, 19.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(80, 90, 105);
    doc.text(
      `Total ${entries.length} entri tercatat • Diunduh: ${new Date().toLocaleString('id-ID')}`,
      14,
      25
    );

    const b07Head: RowInput[] = [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Tanggal', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Nomor & Tanggal', colSpan: 3, styles: { halign: 'center' } },
        { content: 'Petugas yang melaksanakan', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Nama Tempat / Alamat Penyitaan', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Dasar Penyitaan', colSpan: 2, styles: { halign: 'center' } },
        { content: 'Keterangan', rowSpan: 2, styles: { valign: 'middle' } },
      ],
      [
        { content: 'Surat Permintaan Izin / Izin Khusus Penyitaan', styles: { halign: 'center' } },
        { content: 'Surat Perintah Permintaan', styles: { halign: 'center' } },
        { content: 'Surat Tanda Permintaan', styles: { halign: 'center' } },
        { content: 'Nomor Laporan Polisi', styles: { halign: 'center' } },
        { content: 'Nomor Surat Penetapan Izin Penyitaan', styles: { halign: 'center' } },
      ],
    ];

    autoTable(doc, {
      startY: 29,
      head: b07Head,
      body: rows.map((r) => r.map((v) => String(v ?? ''))),
      theme: 'grid',
      styles: {
        fontSize: 7,
        cellPadding: 1.8,
        overflow: 'linebreak',
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [10, 22, 40],
        textColor: [232, 207, 120],
        fontStyle: 'bold',
        fontSize: 7,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 12, right: 12, top: 14, bottom: 14 },
    });

    doc.save(filename || `buku-register-b.07-${stamp}.pdf`);
    return;
  }

  if (schema && isGroupedSpBook(bookLabel)) {
    const subColLabel =
      bookLabel === 'B.08' ? 'Surat Perintah Penyidikan' : 'Surat Perintah Penyelidikan';
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(10, 22, 40);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA — POLDA BANTEN', 14, 13);

    doc.setFontSize(13);
    doc.text(
      `BUKU REGISTER ${bookLabel} (${bookLabel === 'B.08' ? 'SP SIDIK DAN GAS' : 'SP LIDIK DAN GAS'})`,
      14,
      19.5
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(80, 90, 105);
    doc.text(
      `Total ${entries.length} entri tercatat • Diunduh: ${new Date().toLocaleString('id-ID')}`,
      14,
      25
    );

    const groupedHead: RowInput[] = [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Nomor & Tanggal', colSpan: 2, styles: { halign: 'center' } },
        { content: 'NAMA, PANGKAT, & NRP', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'KEPERLUAN', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'LAMANYA BERTUGAS', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'KETERANGAN', rowSpan: 2, styles: { valign: 'middle' } },
      ],
      [
        { content: subColLabel, styles: { halign: 'center' } },
        { content: 'Surat Perintah Tugas', styles: { halign: 'center' } },
      ],
    ];

    autoTable(doc, {
      startY: 29,
      head: groupedHead,
      body: rows.map((r) => r.map((v) => String(v ?? ''))),
      theme: 'grid',
      styles: {
        fontSize: 7.5,
        cellPadding: 2,
        overflow: 'linebreak',
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [10, 22, 40],
        textColor: [232, 207, 120],
        fontStyle: 'bold',
        fontSize: 7.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 14, right: 14, top: 14, bottom: 14 },
    });

    doc.save(filename || `buku-register-${bookLabel.toLowerCase()}-${stamp}.pdf`);
    return;
  }

  if (schema && bookLabel === 'B.09') {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a3',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(10, 22, 40);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA — POLDA BANTEN', 14, 13);

    doc.setFontSize(14);
    doc.text('BUKU REGISTER B.09 (PENAHANAN)', 14, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(80, 90, 105);
    doc.text(
      `Total ${entries.length} entri tercatat • Diunduh: ${new Date().toLocaleString('id-ID')}`,
      14,
      26
    );

    const b09Head: RowInput[] = [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Nama', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Umur', colSpan: 2, styles: { halign: 'center' } },
        { content: 'Perkara dan Pasal Yang Dilanggar', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Alamat', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Nomor Laporan Polisi (No. LP)', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Nomor Surat Perintah Penahanan (No. SSP)', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Perpanjangan Penahanan', colSpan: 2, styles: { halign: 'center' } },
        { content: 'Surat Perintah Penangguhan Penahanan', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'No. Surat Perintah Pengalihan Jenis Penahanan', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'No. Surat Perintah Pembantaran Tahanan', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Nomor Surat Pengeluaran Tahanan', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Tindak Pidana dan Pasal yang dipersangkakan', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Tanggal', colSpan: 2, styles: { halign: 'center' } },
        { content: 'Rumus Sidik Jari', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Keterangan', rowSpan: 2, styles: { valign: 'middle' } },
      ],
      [
        { content: 'Lk', styles: { halign: 'center' } },
        { content: 'Pr', styles: { halign: 'center' } },
        { content: 'No. Surat Permintaan Perpanjangan Penahanan', styles: { halign: 'center' } },
        { content: 'No. Surat Perintah Perpanjangan Penahanan', styles: { halign: 'center' } },
        { content: 'Masuk', styles: { halign: 'center' } },
        { content: 'Keluar', styles: { halign: 'center' } },
      ],
    ];

    autoTable(doc, {
      startY: 30,
      head: b09Head,
      body: rows.map((r) => r.map((v) => String(v ?? ''))),
      theme: 'grid',
      styles: {
        fontSize: 6.5,
        cellPadding: 1.5,
        overflow: 'linebreak',
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [10, 22, 40],
        textColor: [232, 207, 120],
        fontStyle: 'bold',
        fontSize: 6.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 10, right: 10, top: 14, bottom: 14 },
    });

    doc.save(filename || `buku-register-b.09-${stamp}.pdf`);
    return;
  }

  if (schema && bookLabel === 'B.10') {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(10, 22, 40);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA — POLDA BANTEN', 14, 13);

    doc.setFontSize(13);
    doc.text('BUKU REGISTER B.10 (BERKAS PERKARA)', 14, 19.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(80, 90, 105);
    doc.text(
      `Total ${entries.length} entri tercatat • Diunduh: ${new Date().toLocaleString('id-ID')}`,
      14,
      25
    );

    const b10Head: RowInput[] = [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Tanggal Berkas Perkara', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Nomor & Tanggal Laporan Polisi', rowSpan: 2, styles: { valign: 'middle' } },
        {
          content: 'Uraian singkat peristiwa dan Pasal yang dilanggar',
          rowSpan: 2,
          styles: { valign: 'middle' },
        },
        {
          content: 'Nama, Tgl. Lahir / Umur, Pekerjaan dan Alamat',
          colSpan: 2,
          styles: { halign: 'center' },
        },
        { content: 'Penyidik / Penyidik Pembantu', rowSpan: 2, styles: { valign: 'middle' } },
      ],
      [
        { content: 'Korban / Saksi', styles: { halign: 'center' } },
        { content: 'Tersangka', styles: { halign: 'center' } },
      ],
    ];

    autoTable(doc, {
      startY: 29,
      head: b10Head,
      body: rows.map((r) => r.map((v) => String(v ?? ''))),
      theme: 'grid',
      styles: {
        fontSize: 7.5,
        cellPadding: 2,
        overflow: 'linebreak',
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [10, 22, 40],
        textColor: [232, 207, 120],
        fontStyle: 'bold',
        fontSize: 7.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 14, right: 14, top: 14, bottom: 14 },
    });

    doc.save(filename || `buku-register-b.10-${stamp}.pdf`);
    return;
  }

  if (schema && bookLabel === 'B.13') {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a3',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(10, 22, 40);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA — POLDA BANTEN', 14, 13);

    doc.setFontSize(14);
    doc.text('BUKU REGISTER B.13 (SURAT TANDA PENERIMAAN / STP)', 14, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(80, 90, 105);
    doc.text(
      `Total ${entries.length} entri tercatat • Diunduh: ${new Date().toLocaleString('id-ID')}`,
      14,
      26
    );

    const b13Head: RowInput[] = [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Penerimaan', colSpan: 4, styles: { halign: 'center' } },
        { content: 'Penitipan / Penyimpanan', colSpan: 4, styles: { halign: 'center' } },
        { content: 'Pengiriman', colSpan: 4, styles: { halign: 'center' } },
        { content: 'Keterangan', rowSpan: 2, styles: { valign: 'middle' } },
      ],
      [
        { content: 'Jenis & Jumlah Barang Bukti', styles: { halign: 'center' } },
        { content: 'No. & Tanggal Surat Tanda Penerimaan', styles: { halign: 'center' } },
        { content: 'Nama Tersangka', styles: { halign: 'center' } },
        { content: 'Nama Pemilik', styles: { halign: 'center' } },
        { content: 'Tanggal', styles: { halign: 'center' } },
        { content: 'Yang Menerima Penitipan Penyimpanan', styles: { halign: 'center' } },
        { content: 'Dasar Penitipan / Penyimpanan', styles: { halign: 'center' } },
        { content: 'Yang Menitipkan', styles: { halign: 'center' } },
        { content: 'Kepada Siapa', styles: { halign: 'center' } },
        { content: 'Yang Menitipkan', styles: { halign: 'center' } },
        { content: 'Tanggal', styles: { halign: 'center' } },
        { content: 'Oleh Siapa', styles: { halign: 'center' } },
      ],
    ];

    autoTable(doc, {
      startY: 30,
      head: b13Head,
      body: rows.map((r) => r.map((v) => String(v ?? ''))),
      theme: 'grid',
      styles: {
        fontSize: 7,
        cellPadding: 1.8,
        overflow: 'linebreak',
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [10, 22, 40],
        textColor: [232, 207, 120],
        fontStyle: 'bold',
        fontSize: 7,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 10, right: 10, top: 14, bottom: 14 },
    });

    doc.save(filename || `buku-register-b.13-${stamp}.pdf`);
    return;
  }

  if (schema && bookLabel === 'B.15') {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(10, 22, 40);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA — POLDA BANTEN', 14, 13);

    doc.setFontSize(13);
    doc.text('BUKU REGISTER B.15 (DPO / DPB)', 14, 19.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(80, 90, 105);
    doc.text(
      `Total ${entries.length} entri tercatat • Diunduh: ${new Date().toLocaleString('id-ID')}`,
      14,
      25
    );

    const b15Head: RowInput[] = [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Pelapor No. & Tanggal Lapor Polisi', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Uraian Singkat Kejadian', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Pasal Yang Dilanggar', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Ciri - ciri Identitas', colSpan: 2, styles: { halign: 'center' } },
        { content: 'Keterangan', rowSpan: 2, styles: { valign: 'middle' } },
      ],
      [
        { content: 'Orang yang Dicari', styles: { halign: 'center' } },
        { content: 'Barang yang Dicari', styles: { halign: 'center' } },
      ],
    ];

    autoTable(doc, {
      startY: 29,
      head: b15Head,
      body: rows.map((r) => r.map((v) => String(v ?? ''))),
      theme: 'grid',
      styles: {
        fontSize: 7.5,
        cellPadding: 2,
        overflow: 'linebreak',
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [10, 22, 40],
        textColor: [232, 207, 120],
        fontStyle: 'bold',
        fontSize: 7.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 14, right: 14, top: 14, bottom: 14 },
    });

    doc.save(filename || `buku-register-b.15-${stamp}.pdf`);
    return;
  }

  if (schema && bookLabel === 'B.16') {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(10, 22, 40);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA — POLDA BANTEN', 14, 13);

    doc.setFontSize(13);
    doc.text('BUKU REGISTER B.16 (VISUM)', 14, 19.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(80, 90, 105);
    doc.text(
      `Total ${entries.length} entri tercatat • Diunduh: ${new Date().toLocaleString('id-ID')}`,
      14,
      25
    );

    const b16Head: RowInput[] = [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Tanggal Surat Permintaan', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Identitas Korban', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'No. dan Tanggal', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Uraian Singkat Kejadian', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Permintaan Pemeriksaan', colSpan: 3, styles: { halign: 'center' } },
        { content: 'Keterangan', rowSpan: 2, styles: { valign: 'middle' } },
      ],
      [
        { content: 'Luka', styles: { halign: 'center' } },
        { content: 'Korban Perkosaan / Zinah', styles: { halign: 'center' } },
        { content: 'Mayat', styles: { halign: 'center' } },
      ],
    ];

    autoTable(doc, {
      startY: 29,
      head: b16Head,
      body: rows.map((r) => r.map((v) => String(v ?? ''))),
      theme: 'grid',
      styles: {
        fontSize: 7.5,
        cellPadding: 2,
        overflow: 'linebreak',
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [10, 22, 40],
        textColor: [232, 207, 120],
        fontStyle: 'bold',
        fontSize: 7.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 14, right: 14, top: 14, bottom: 14 },
    });

    doc.save(filename || `buku-register-b.16-${stamp}.pdf`);
    return;
  }

  if (schema && bookLabel === 'B.17') {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(10, 22, 40);
    doc.text('KEPOLISIAN NEGARA REPUBLIK INDONESIA — POLDA BANTEN', 14, 13);

    doc.setFontSize(13);
    doc.text('BUKU REGISTER B.17 (EKSPEDISI BERKAS PERKARA)', 14, 19.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(80, 90, 105);
    doc.text(
      `Total ${entries.length} entri tercatat • Diunduh: ${new Date().toLocaleString('id-ID')}`,
      14,
      25
    );

    const b17Head: RowInput[] = [
      [
        { content: 'No', rowSpan: 2, styles: { halign: 'center', valign: 'middle' } },
        { content: 'Tanggal Surat Permintaan', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Identitas Tersangka / Saksi', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'No dan Tanggal', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Uraian Singkat Kejadian', rowSpan: 2, styles: { valign: 'middle' } },
        { content: 'Penerimaan', colSpan: 2, styles: { halign: 'center' } },
        { content: 'Keterangan', rowSpan: 2, styles: { valign: 'middle' } },
      ],
      [
        { content: 'No.', styles: { halign: 'center' } },
        { content: 'Tgl. Surat', styles: { halign: 'center' } },
      ],
    ];

    autoTable(doc, {
      startY: 29,
      head: b17Head,
      body: rows.map((r) => r.map((v) => String(v ?? ''))),
      theme: 'grid',
      styles: {
        fontSize: 7.5,
        cellPadding: 2,
        overflow: 'linebreak',
        textColor: [15, 23, 42],
        lineColor: [203, 213, 225],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [10, 22, 40],
        textColor: [232, 207, 120],
        fontStyle: 'bold',
        fontSize: 7.5,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 14, right: 14, top: 14, bottom: 14 },
    });

    doc.save(filename || `buku-register-b.17-${stamp}.pdf`);
    return;
  }

  exportTableToPdf({
    title: `BUKU REGISTER PERKARA (${bookLabel === 'ALL' ? 'B.01 – B.19' : bookLabel}) — DITRESKRIMUM`,
    subtitle: `Total ${entries.length} entri tercatat`,
    sheetName: 'Buku Register',
    filename: filename || `buku-register-${bookLabel.toLowerCase()}-${stamp}.pdf`,
    headers,
    rows,
  });
}
