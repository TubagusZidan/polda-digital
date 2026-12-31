import { ARCHIVE_CATEGORIES } from '../config/constants';
import { AUTHORIZED_OFFICERS } from '../config/officers';
import type { ArchiveItem, AuditLog, OfficerProfile } from '../types/archive';
import { formatBytes, formatDateID, formatDateTimeID } from '../utils/format';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  matchedArchives?: ArchiveItem[];
  source?: 'local' | 'gemini';
}

export const isGeminiConfigured: boolean = Boolean(import.meta.env.VITE_GEMINI_API_KEY?.trim());

export const QUICK_PROMPTS: string[] = [
  'Ringkasan arsip',
  'Daftar Laporan Polisi',
  'Tampilkan arsip rahasia',
  'Statistik per kategori',
  'Aktivitas petugas terakhir',
  'Panduan cara unggah & Firebase',
  'Apa kegunaan website arsip digital?',
  'Jenis laporan apa saja yang dapat disimpan?',
  'Bagaimana cara mencari arsip lama?',
  'Bagaimana keamanan arsip rahasia?',
];

const STOPWORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'ini', 'itu', 'ada', 'apa', 'saja', 'tolong',
  'mohon', 'cari', 'carikan', 'tampilkan', 'lihat', 'buka', 'daftar', 'semua',
  'dengan', 'untuk', 'pada', 'saya', 'kami', 'kita', 'nya', 'apakah', 'tentang',
  'bagaimana', 'dong', 'ya', 'yah', 'min', 'arsip', 'berkas', 'data', 'mana',
]);

function extractKeywords(raw: string): string[] {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9/.\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

function scoreArchiveMatch(item: ArchiveItem, rawQuery: string, keywords: string[]): number {
  const q = rawQuery.toLowerCase().trim();
  const num = (item.archiveNumber || '').toLowerCase();
  const title = (item.title || '').toLowerCase();
  const desc = (item.description || '').toLowerCase();
  const cat = (item.category || '').toLowerCase();
  const cls = (item.classification || '').toLowerCase();
  const media = (item.mediaType || '').toLowerCase();
  const fileName = (item.fileName || '').toLowerCase();
  const subdit = (item.subdit || '').toLowerCase();
  const unit = (item.unit || '').toLowerCase();
  const pelapor = (item.pelapor || '').toLowerCase();
  const tersangka = (item.tersangka || '').toLowerCase();
  const uploader = `${item.uploadedByName} ${item.uploadedByRank} ${item.uploadedByNrp}`.toLowerCase();
  const tags = (item.tags || []).join(' ').toLowerCase();
  const docDate = (item.documentDate || '').toLowerCase();

  let score = 0;

  if (q.length >= 3) {
    if (num.includes(q)) score += 20;
    if (title.includes(q)) score += 14;
    if (pelapor.includes(q) || tersangka.includes(q)) score += 16;
    if (subdit.includes(q) || unit.includes(q)) score += 12;
  }

  for (const kw of keywords) {
    if (num.includes(kw)) score += 9;
    if (title.includes(kw)) score += 6;
    if (pelapor.includes(kw) || tersangka.includes(kw)) score += 8;
    if (subdit.includes(kw) || unit.includes(kw)) score += 6;
    if (cat.includes(kw)) score += 4;
    if (tags.includes(kw)) score += 5;
    if (uploader.includes(kw)) score += 5;
    if (fileName.includes(kw)) score += 4;
    if (desc.includes(kw)) score += 2;
    if (docDate.includes(kw)) score += 5;
    if (cls === kw) score += 6;
    if (media === kw) score += 5;
  }

  return score;
}

function findMatchingArchives(query: string, archives: ArchiveItem[], max = 5): ArchiveItem[] {
  const keywords = extractKeywords(query);
  const scored = archives
    .map((item) => ({ item, score: scoreArchiveMatch(item, query, keywords) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, max).map((e) => e.item);
}


/**
 * Basis pengetahuan umum SIP-ARSIP BINOPS.
 * Jawaban ini menjelaskan fitur aplikasi yang memang tersedia dan membedakan
 * fitur aplikasi dari proses/kebijakan di luar sistem.
 */
function buildKnowledgeResponse(query: string): string | null {
  const q = query.toLowerCase();

  if (/apa itu|pengertian|maksud.*arsip digital|definisi.*arsip/.test(q)) {
    return (
      `**SIP-ARSIP BINOPS** adalah Sistem Informasi Pengarsipan Digital untuk membantu pengelolaan dokumen dan dokumentasi secara elektronik di lingkungan BINOPS Ditreskrimum Polda Banten. ` +
      `Melalui sistem ini, petugas yang berwenang dapat menyimpan, mengelompokkan, mencari, melihat pratinjau, mengunduh, dan mengelola metadata arsip sesuai hak akses.`
    );
  }
  if (/kegunaan|manfaat|fungsi|tujuan|kenapa.*dibuat|mengapa.*dibuat/.test(q)) {
    return (
      `**Kegunaan SIP-ARSIP BINOPS:**\\n` +
      `1. Memusatkan penyimpanan dokumen dan dokumentasi dalam bentuk digital.\\n` +
      `2. Memudahkan pencarian arsip berdasarkan judul, nomor arsip/LP/surat, kategori, tanggal, tag, nama file, atau metadata yang tersedia.\\n` +
      `3. Mengelompokkan arsip menurut kategori, jenis media, dan tingkat klasifikasi.\\n` +
      `4. Menyediakan pratinjau dan unduh berkas sesuai izin pengguna.\\n` +
      `5. Mencatat aktivitas penting seperti melihat, mengunggah, mengubah, mengunduh, dan menghapus arsip pada Log Audit.\\n` +
      `6. Membantu membuat rekap register arsip dalam format CSV.\\n\\n` +
      `Sistem ini merupakan sarana pengelolaan arsip digital, bukan pengganti prosedur resmi pelaporan atau sistem penanganan perkara.`
    );
  }
  if (/jenis.*(laporan|dokumen|arsip)|laporan.*(apa saja|jenis)|arsip.*(apa saja|jenis)|bisa.*disimpan|dapat.*disimpan/.test(q)) {
    return (
      `Jenis arsip yang dapat dikelola mengikuti kategori yang tersedia di aplikasi, yaitu:\\n` +
      `• **Laporan Polisi (LP)**\\n• **Surat Masuk / Keluar**\\n• **Gakkum & Penyidikan**\\n` +
      `• **Analisis & Evaluasi**\\n• **Opsnal & Rencana Giat**\\n• **Renmin & Administrasi**\\n` +
      `• **Dokumentasi Kegiatan**\\n\\n` +
      `Aplikasi mendukung dokumen (PDF, Word, Excel, PowerPoint, TXT, CSV), foto, video, serta berkas arsip lain seperti ZIP/RAR/7Z, sesuai batas ukuran dan format yang dikonfigurasi. Pastikan setiap berkas yang diunggah memang boleh disimpan pada sistem ini.`
    );
  }
  if (/cara.*(unggah|upload|simpan)|unggah.*(laporan|arsip)|upload.*(laporan|arsip)/.test(q)) {
    return (
      `**Cara mengunggah laporan atau arsip:**\\n` +
      `1. Masuk menggunakan akun yang telah diotorisasi.\\n` +
      `2. Pilih **Unggah Arsip Baru**.\\n` +
      `3. Pilih file yang akan disimpan.\\n` +
      `4. Lengkapi metadata seperti judul, nomor arsip/LP/surat, kategori, klasifikasi, tanggal dokumen, tag, dan keterangan.\\n` +
      `5. Periksa kembali isian, lalu simpan/unggah.\\n\\n` +
      `Pastikan klasifikasi dan kelengkapan metadata sesuai ketentuan internal. Jika tombol atau nama kolom berbeda pada versi aplikasi, ikuti tampilan yang tersedia.`
    );
  }
  if (/cara.*(cari|temukan)|mencari.*(arsip|laporan)|arsip.*(lama|terdahulu)|laporan.*(lama|terdahulu)/.test(q)) {
    return (
      `**Cara mencari arsip:** buka menu daftar arsip, lalu gunakan kolom pencarian atau filter. Pencarian dapat dibantu dengan judul, nomor LP/arsip/surat, kategori, tanggal, tag, nama file, nama/NRP pengunggah, serta metadata seperti Subdit, Unit, Pelapor, atau Tersangka jika tersedia pada dokumen.\\n\\n` +
      `Jika hasil tidak muncul, periksa ejaan/nomor, hapus filter yang tidak diperlukan, dan pastikan akun memiliki hak akses ke arsip tersebut.`
    );
  }
  if (/klasifikasi|rahasia|terbatas|keamanan|aman.*arsip|siapa.*akses/.test(q)) {
    return (
      `Aplikasi memiliki tiga tingkat klasifikasi: **BIASA**, **TERBATAS**, dan **RAHASIA**. Klasifikasi membantu menandai tingkat sensitivitas arsip. Akses aktual tetap mengikuti aturan autentikasi dan keamanan Firebase yang diterapkan pada project. Aktivitas melihat, mengunduh, mengubah, atau menghapus arsip dapat tercatat pada Log Audit.\\n\\n` +
      `Jangan membagikan kredensial, tautan unduhan, atau isi dokumen kepada pihak yang tidak berwenang. Chatbot hanya boleh membantu sesuai hak akses akun yang sedang masuk.`
    );
  }
  if (/apa.*(chatbot|asisten ai)|fungsi.*(chatbot|ai)|kegunaan.*(chatbot|ai)/.test(q)) {
    return (
      `Chatbot **Asisten AI Arsip BINOPS** membantu menjelaskan penggunaan aplikasi, memberi panduan unggah dan pencarian, serta menjawab pertanyaan berdasarkan metadata arsip dan Log Audit yang tersedia untuk sesi pengguna. Jika AI tidak menemukan data yang mendukung jawaban, chatbot seharusnya menyampaikan bahwa informasi belum tersedia dan tidak mengarang nomor atau isi laporan.`
    );
  }
  if (/admin|anggota|hak akses|perbedaan.*akun|siapa.*menggunakan|siapa.*pakai/.test(q)) {
    return (
      `Penggunaan SIP-ARSIP dibatasi untuk akun petugas yang telah diotorisasi. Konfigurasi project saat ini menetapkan **1 akun pemegang arsip resmi** dan tidak menyediakan pendaftaran mandiri. Hak akses baca, unggah, ubah, dan hapus ditentukan oleh autentikasi serta aturan keamanan Firebase; jangan menganggap semua pengguna memiliki kewenangan yang sama.`
    );
  }
  if (/edit|ubah.*arsip|perbarui.*arsip|hapus.*arsip|menghapus/.test(q)) {
    return (
      `Metadata arsip dapat diperbarui melalui tindakan **Edit** pada arsip yang dipilih, sedangkan penghapusan dilakukan melalui tindakan **Hapus** dan konfirmasi. Tindakan tersebut memerlukan hak akses yang sesuai dan dicatat pada Log Audit. Periksa kembali nomor, judul, klasifikasi, dan tanggal sebelum menyimpan perubahan atau menghapus berkas.`
    );
  }
  if (/log audit|riwayat aktivitas|aktivitas.*dicatat|mencatat.*aktivitas/.test(q)) {
    return (
      `**Log Audit** adalah catatan aktivitas sistem. Project ini mencatat aktivitas seperti LOGIN, LOGOUT, UPLOAD, UPDATE, VIEW, DOWNLOAD, dan DELETE, termasuk identitas petugas, waktu, serta detail tindakan yang tersedia. Log dapat dilihat melalui menu **Log Audit Aktivitas**.`
    );
  }
  if (/download|unduh|ekspor|csv|excel|rekap/.test(q)) {
    return (
      `Arsip dapat diunduh dari pratinjau apabila akun memiliki izin dan berkas tersedia. Untuk rekap daftar arsip, gunakan tombol **Rekap CSV** di bagian atas aplikasi. File CSV dapat dibuka menggunakan Microsoft Excel atau aplikasi spreadsheet lain.`
    );
  }
  if (/hp|ponsel|mobile|handphone|android|iphone/.test(q)) {
    return (
      `SIP-ARSIP merupakan aplikasi web yang dapat dibuka melalui browser. Kenyamanan penggunaan di HP bergantung pada ukuran layar dan tampilan responsif pada perangkat. Untuk mengelola dokumen berukuran besar, komputer/laptop biasanya lebih praktis.`
    );
  }
  if (/lupa password|lupa kata sandi|tidak bisa login|gagal login|login gagal/.test(q)) {
    return (
      `Jika gagal masuk, periksa kembali alamat email dan kata sandi, pastikan akun telah dibuat/diotorisasi pada Firebase Authentication, dan periksa koneksi internet. Project ini tidak menyediakan pendaftaran mandiri. Jika tetap gagal, hubungi pengelola Firebase/admin yang berwenang; jangan mengirimkan kata sandi melalui chatbot.`
    );
  }
  if (/file.*gagal|gagal.*(upload|unggah)|ukuran file|format file/.test(q)) {
    return (
      `Jika unggahan gagal, periksa koneksi internet, format file yang didukung, ukuran berkas, kapasitas penyimpanan, serta aturan Firebase Storage. Batas konfigurasi project saat ini adalah **25 MB** untuk dokumen/foto/berkas lain dan **100 MB** untuk video. Jika masalah berlanjut, hubungi pengelola sistem.`
    );
  }
  if (/website.*(error|gangguan)|web.*tidak bisa|sistem.*bermasalah|arsip.*tidak ditemukan/.test(q)) {
    return (
      `Jika website mengalami gangguan atau arsip tidak ditemukan, coba muat ulang halaman, periksa koneksi, pastikan kata kunci dan filter pencarian benar, lalu periksa kembali status akun. Jika masalah berlanjut, catat pesan kesalahan dan waktu kejadian untuk disampaikan kepada admin.`
    );
  }
  return null;
}


function buildLocalResponse(
  query: string,
  archives: ArchiveItem[],
  auditLogs: AuditLog[],
  currentOfficer: OfficerProfile
): { text: string; matchedArchives: ArchiveItem[] } {
  const q = query.toLowerCase().trim();

  const knowledgeAnswer = buildKnowledgeResponse(query);
  if (knowledgeAnswer) {
    return { text: knowledgeAnswer, matchedArchives: [] };
  }

  // 1. Greeting
  if (/^(halo|hai|hi|hello|selamat|assalam|p|test|tes)\b/.test(q) && q.length < 36) {
    return {
      text:
        `Siap, ${currentOfficer.rank} ${currentOfficer.name}! Saya **Asisten AI Arsip BINOPS** Ditreskrimum Polda Banten.\n\n` +
        `Saat ini tercatat **${archives.length} arsip** di dalam sistem. Anda bisa menanyakan ringkasan, mencari **No. LP/Surat**, **Subdit/Unit**, **Pelapor/Tersangka**, **arsip rahasia**, **log aktivitas**, atau panduan penggunaan.`,
      matchedArchives: [],
    };
  }

  // 2. Help / Guide / Upload / Firebase / Access Control
  if (
    /cara|panduan|bantuan|help|tutorial|firebase|env|rules|login|2 orang|dua orang|slot|ekspor|csv|excel/.test(
      q
    ) &&
    !/cari|carikan/.test(q)
  ) {
    if (/firebase|env|rules|database|storage|firestore/.test(q)) {
      return {
        text:
          `Berikut cara menghubungkan aplikasi ini ke **Firebase** asli:\n` +
          `1. Buat project baru di **console.firebase.google.com**.\n` +
          `2. Aktifkan **Authentication (Email/Password)** lalu tambahkan **tepat 1 akun email polisi pemegang arsip**.\n` +
          `3. Aktifkan **Cloud Firestore** & **Firebase Storage**.\n` +
          `4. Terapkan aturan keamanan dari file \`firestore.rules\` dan \`storage.rules\` (ganti email resminya).\n` +
          `5. Tempelkan \`firebaseConfig\` di menu **Akun & Firebase → Koneksi Cepat Firebase** (atau isi file \`.env\`).\n\n` +
          `Setelah terhubung, setiap unggahan otomatis tersimpan ke Firebase Cloud secara real-time!`,
        matchedArchives: [],
      };
    }

    if (/login|1 orang|satu orang|2 orang|dua orang|slot|akun|password|sandi/.test(q)) {
      const list = AUTHORIZED_OFFICERS.map(
        (o) => `• **Pemegang Arsip Resmi**: ${o.name} (NRP ${o.nrp})`
      ).join('\n');
      return {
        text:
          `Sistem arsip **BINOPS Ditreskrimum Polda Banten** dikunci ketat hanya untuk **1 akun polisi resmi pemegang arsip** (tidak ada registrasi mandiri):\n` +
          `${list}\n\n` +
          `Validasi diterapkan di 3 lapisan: Gerbang Login, **Firestore Rules**, dan **Storage Rules**.`,
        matchedArchives: [],
      };
    }

    if (/ekspor|csv|excel|rekap/.test(q)) {
      return {
        text:
          `Untuk mengunduh rekap arsip ke Excel:\n` +
          `Klik tombol **Rekap CSV** di pojok kanan atas layar. File CSV berformat UTF-8 sudah mencakup Nomor LP/Surat, Judul, Jenis, Kategori, Klasifikasi, Tanggal, **Subdit**, **Unit**, **Pelapor**, **Tersangka**, ukuran, dan pengunggah.`,
        matchedArchives: [],
      };
    }

    return {
      text:
        `Panduan singkat **SIP-ARSIP BINOPS**:\n` +
        `• **Unggah Arsip**: klik tombol emas **Unggah Arsip Baru** di sidebar (mendukung PDF, DOCX, XLSX, ZIP, JPG/PNG, MP4 hingga 100 MB).\n` +
        `• **Pencarian Cepat**: gunakan filter **No. LP/Surat**, **Kategori**, **Tahun**, **Tanggal**, dan khusus pada menu **Dokumen & Surat** tersedia filter **Subdit**, **Unit**, dan **Pelapor/Tersangka**.\n` +
        `• **Pratinjau & Edit**: klik arsip mana pun untuk membuka pratinjau, mengunduh, mengedit metadata, atau menghapus.`,
      matchedArchives: [],
    };
  }

  // 3. Summary / Total / Storage / Statistics
  if (
    /ringkas|ringkasan|statistik|rekap|berapa|jumlah|total|kapasitas|ukuran|storage|penyimpanan/.test(
      q
    )
  ) {
    const dokumen = archives.filter((a) => a.mediaType === 'dokumen').length;
    const foto = archives.filter((a) => a.mediaType === 'foto').length;
    const video = archives.filter((a) => a.mediaType === 'video').length;
    const file = archives.filter((a) => a.mediaType === 'file').length;
    const totalBytes = archives.reduce((sum, a) => sum + (a.fileSize || 0), 0);
    const rahasia = archives.filter((a) => a.classification === 'RAHASIA').length;
    const terbatas = archives.filter((a) => a.classification === 'TERBATAS').length;
    const biasa = archives.filter((a) => a.classification === 'BIASA').length;

    if (/kategori/.test(q)) {
      const catLines = ARCHIVE_CATEGORIES.map((cat) => {
        const count = archives.filter((a) => a.category === cat).length;
        return `• ${cat}: **${count}** arsip`;
      }).join('\n');
      return {
        text: `Distribusi **${archives.length} arsip** berdasarkan kategori ruangan BINOPS:\n${catLines}`,
        matchedArchives: [],
      };
    }

    const officerLines = AUTHORIZED_OFFICERS.map((o) => {
      const cnt = archives.filter((a) => a.uploadedByEmail.toLowerCase() === o.email).length;
      return `• ${o.name} (${o.rank}, NRP ${o.nrp}): **${cnt}** arsip`;
    }).join('\n');

    return {
      text:
        `Berikut **ringkasan live** ruang arsip BINOPS Ditreskrimum Polda Banten:\n` +
        `• **Total Arsip**: ${archives.length} berkas (**${formatBytes(totalBytes)}**)\n` +
        `• **Jenis Media**: ${dokumen} Dokumen • ${foto} Foto • ${video} Video • ${file} File Lain\n` +
        `• **Klasifikasi**: ${rahasia} Rahasia • ${terbatas} Terbatas • ${biasa} Biasa\n\n` +
        `**Pemegang Arsip Resmi:**\n${officerLines}`,
      matchedArchives: [],
    };
  }

  // 4. Audit log / Recent activity
  if (/audit|log|aktivitas|riwayat|terakhir login|siapa yang/.test(q)) {
    const recent = auditLogs.slice(0, 5);
    if (recent.length === 0) {
      return {
        text: 'Belum ada aktivitas petugas yang tercatat pada Log Audit.',
        matchedArchives: [],
      };
    }
    const lines = recent
      .map(
        (l) =>
          `• \`${l.action}\` oleh **${l.actorRank}** (${formatDateTimeID(l.timestamp)}) — ${l.detail}`
      )
      .join('\n');
    return {
      text: `**5 aktivitas terakhir** pada Log Audit ruangan BINOPS:\n${lines}\n\nLihat daftar lengkap di menu **Log Audit Aktivitas**.`,
      matchedArchives: [],
    };
  }

  // 5. Classification-specific queries
  if (/\brahasia\b/.test(q)) {
    const items = archives.filter((a) => a.classification === 'RAHASIA');
    return {
      text:
        items.length > 0
          ? `Ditemukan **${items.length} arsip berklasifikasi RAHASIA**. Setiap akses pratinjau tercatat otomatis di Log Audit:`
          : 'Saat ini belum ada arsip berklasifikasi RAHASIA.',
      matchedArchives: items.slice(0, 6),
    };
  }
  if (/\bterbatas\b/.test(q)) {
    const items = archives.filter((a) => a.classification === 'TERBATAS');
    return {
      text:
        items.length > 0
          ? `Ditemukan **${items.length} arsip berklasifikasi TERBATAS**:`
          : 'Belum ada arsip berklasifikasi TERBATAS.',
      matchedArchives: items.slice(0, 6),
    };
  }
  if (/\bbiasa\b/.test(q)) {
    const items = archives.filter((a) => a.classification === 'BIASA');
    return {
      text:
        items.length > 0
          ? `Ditemukan **${items.length} arsip berklasifikasi BIASA**:`
          : 'Belum ada arsip berklasifikasi BIASA.',
      matchedArchives: items.slice(0, 6),
    };
  }

  // 6. Laporan Polisi (LP) shortcut
  if (/laporan polisi|\blp\b/.test(q) && !/lp\/b\/\d+/.test(q)) {
    const items = archives.filter(
      (a) =>
        a.category === 'Laporan Polisi (LP)' ||
        a.archiveNumber.toUpperCase().startsWith('LP/')
    );
    return {
      text:
        items.length > 0
          ? `Ditemukan **${items.length} berkas Laporan Polisi (LP)** di arsip BINOPS:`
          : 'Belum ada berkas Laporan Polisi (LP) yang tersimpan.',
      matchedArchives: items.slice(0, 6),
    };
  }

  // 7. Media type queries
  if (/\bfoto\b|\bgaleri\b|\bgambar\b/.test(q) && extractKeywords(q).length <= 2) {
    const items = archives.filter((a) => a.mediaType === 'foto');
    return {
      text:
        items.length > 0
          ? `Tersedia **${items.length} foto dokumentasi**. Berikut daftar terbaru:`
          : 'Belum ada foto dokumentasi yang diunggah.',
      matchedArchives: items.slice(0, 6),
    };
  }
  if (/\bvideo\b|\brekaman\b/.test(q) && extractKeywords(q).length <= 2) {
    const items = archives.filter((a) => a.mediaType === 'video');
    return {
      text:
        items.length > 0
          ? `Tersedia **${items.length} video rekaman**. Berikut daftar terbaru:`
          : 'Belum ada video rekaman yang diunggah.',
      matchedArchives: items.slice(0, 6),
    };
  }
  if (/\bdokumen\b|\bsurat\b/.test(q) && extractKeywords(q).length <= 2) {
    const items = archives.filter((a) => a.mediaType === 'dokumen');
    return {
      text:
        items.length > 0
          ? `Tersedia **${items.length} dokumen & surat**. Berikut daftar terbaru:`
          : 'Belum ada dokumen atau surat yang diunggah.',
      matchedArchives: items.slice(0, 6),
    };
  }

  // 8. Smart keyword / LP / Subdit / Unit / Pelapor / Tersangka search
  const matches = findMatchingArchives(query, archives, 6);
  if (matches.length > 0) {
    const top = matches[0];
    const extraInfo =
      top.mediaType === 'dokumen' && (top.subdit || top.unit || top.pelapor || top.tersangka)
        ? `\nContoh teratas: **${top.archiveNumber}** (${[top.subdit, top.unit]
            .filter(Boolean)
            .join(' • ') || top.category}) — tanggal ${formatDateID(top.documentDate)}.`
        : `\nContoh teratas: **${top.archiveNumber}** — tanggal ${formatDateID(top.documentDate)}.`;

    return {
      text: `Ditemukan **${matches.length} arsip relevan** untuk pencarian *"${query.trim()}"*:${extraInfo}\nKlik kartu di bawah untuk langsung membuka pratinjau:`,
      matchedArchives: matches,
    };
  }

  // 9. Fallback helpful suggestion
  return {
    text:
      `Saya belum menemukan arsip yang cocok untuk *"${query.trim()}"*.\n\n` +
      `Coba gunakan pertanyaan seperti:\n` +
      `• **"Ringkasan arsip"** atau **"Statistik per kategori"**\n` +
      `• **"Cari LP/B/142"** atau **"Subdit Jatanras"**\n` +
      `• **"Pelapor Hendra"** atau **"Tersangka Rudi"**\n` +
      `• **"Tampilkan arsip rahasia"** atau **"Aktivitas terakhir"**`,
    matchedArchives: [],
  };
}

async function askGeminiApi(
  query: string,
  archives: ArchiveItem[],
  auditLogs: AuditLog[],
  currentOfficer: OfficerProfile
): Promise<string | null> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const catalogLines = archives.slice(0, 60).map((a) => {
    const extras = [
      a.subdit ? `Subdit: ${a.subdit}` : '',
      a.unit ? `Unit: ${a.unit}` : '',
      a.pelapor ? `Pelapor: ${a.pelapor}` : '',
      a.tersangka ? `Tersangka: ${a.tersangka}` : '',
    ]
      .filter(Boolean)
      .join(', ');
    return `- [${a.mediaType.toUpperCase()} | ${a.classification}] ${a.archiveNumber} | "${a.title}" | Kategori: ${a.category} | Tgl: ${a.documentDate} | Ukuran: ${formatBytes(a.fileSize)} | Pengunggah: ${a.uploadedByRank} ${a.uploadedByName}${extras ? ` | ${extras}` : ''}`;
  });

  const logLines = auditLogs
    .slice(0, 12)
    .map((l) => `- ${l.timestamp} | ${l.action} | ${l.actorRank} ${l.actorName} | ${l.detail}`);

  const systemPrompt =
    `Anda adalah Asisten AI resmi untuk aplikasi SIP-ARSIP BINOPS Ditreskrimum Polda Banten.\n` +
    `Pengguna aktif: ${currentOfficer.name} (NRP ${currentOfficer.nrp}).\n` +
    `Jawab dalam Bahasa Indonesia yang sopan, tegas, ringkas, dan akurat HANYA berdasarkan data arsip berikut. Jika data tidak ada, katakan tidak ditemukan.\n` +
    `Catatan konfigurasi project: sistem saat ini mengizinkan 1 akun polisi resmi pemegang arsip dan tidak menyediakan pendaftaran mandiri.\n` +
    `PENGETAHUAN PRODUK SIP-ARSIP:\n` +
    `- Kegunaan: penyimpanan digital terpusat, pengelompokan, pencarian, pratinjau, unduh sesuai izin, pengelolaan metadata, rekap CSV, dan pencatatan Log Audit.\n` +
    `- Kategori: Laporan Polisi (LP), Surat Masuk/Keluar, Gakkum & Penyidikan, Analisis & Evaluasi, Opsnal & Rencana Giat, Renmin & Administrasi, Dokumentasi Kegiatan.\n` +
    `- Format: dokumen PDF/Word/Excel/PowerPoint/TXT/CSV, foto, video, serta ZIP/RAR/7Z sesuai konfigurasi ukuran dan tipe file.\n` +
    `- Klasifikasi: BIASA, TERBATAS, RAHASIA. Hak akses tetap ditentukan autentikasi dan aturan Firebase.\n` +
    `- Log Audit mencatat LOGIN, LOGOUT, UPLOAD, UPDATE, VIEW, DOWNLOAD, DELETE.\n` +
    `- Panduan unggah: login, pilih Unggah Arsip Baru, pilih file, isi metadata, periksa, lalu simpan. Pencarian memakai judul, nomor, kategori, tanggal, tag, nama file, dan metadata yang tersedia.\n` +
    `- Chatbot hanya memberi panduan; jangan mengaku telah membuat/mengubah/menghapus/menemukan dokumen kecuali hasil data di bawah membuktikannya. Jangan mengarang nomor, isi laporan, prosedur resmi, atau data. Jangan membocorkan kredensial maupun data di luar kewenangan.\n` +
    `- Sistem arsip bukan pengganti prosedur resmi pelaporan atau sistem penanganan perkara.\n\n` +
    `DAFTAR ARSIP (${archives.length} total):\n${catalogLines.join('\n')}\n\n` +
    `LOG AUDIT TERBARU:\n${logLines.join('\n')}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: `${systemPrompt}\n\nPertanyaan Petugas: ${query}` }] },
          ],
          generationConfig: { temperature: 0.2, maxOutputTokens: 512 },
        }),
      }
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || null;
  } catch {
    return null;
  }
}

export async function generateChatbotReply(params: {
  query: string;
  archives: ArchiveItem[];
  auditLogs: AuditLog[];
  officer: OfficerProfile;
}): Promise<ChatMessage> {
  const { query, archives, auditLogs, officer } = params;
  const matchedForCards = findMatchingArchives(query, archives, 5);

  if (isGeminiConfigured) {
    const geminiText = await askGeminiApi(query, archives, auditLogs, officer);
    if (geminiText) {
      return {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        text: geminiText,
        timestamp: new Date().toISOString(),
        matchedArchives: matchedForCards,
        source: 'gemini',
      };
    }
  }

  // Simulate slight natural typing pause for local intelligent engine
  await new Promise((r) => setTimeout(r, 220));
  const local = buildLocalResponse(query, archives, auditLogs, officer);
  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    role: 'assistant',
    text: local.text,
    timestamp: new Date().toISOString(),
    matchedArchives: local.matchedArchives,
    source: 'local',
  };
}
