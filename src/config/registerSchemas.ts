import type { RegisterBookCode } from '../types/archive';

export interface RegisterColumnDef {
  key: string;
  label: string;
  group?: string;
  placeholder?: string;
  required?: boolean;
  multiline?: boolean;
}

/**
 * Konfigurasi kolom khusus per Buku Register.
 * Buku yang belum memiliki konfigurasi khusus menggunakan kolom standar.
 */
export const CUSTOM_BOOK_SCHEMAS: Partial<Record<RegisterBookCode, RegisterColumnDef[]>> = {
  'B.01': [
    {
      key: 'nomorLp',
      label: 'No. L.P',
      group: 'LAPORAN POLISI',
      required: true,
      placeholder: 'Contoh: LP/B/112/XII/2026/SPKT.DITRESKRIMUM/POLDA BANTEN',
    },
    {
      key: 'tanggalLp',
      label: 'Tanggal',
      group: 'LAPORAN POLISI',
      placeholder: 'Contoh: 22 Desember 2026',
    },
    {
      key: 'pelaporNama',
      label: 'Nama',
      group: 'PELAPOR',
      placeholder: 'Nama lengkap pelapor',
    },
    {
      key: 'pelaporJk',
      label: 'Lk/Pr',
      group: 'PELAPOR',
      placeholder: 'Lk / Pr',
    },
    {
      key: 'pelaporUmur',
      label: 'Umur',
      group: 'PELAPOR',
      placeholder: 'Contoh: 35 Th',
    },
    {
      key: 'pelaporAlamat',
      label: 'Alamat',
      group: 'PELAPOR',
      multiline: true,
      placeholder: 'Alamat lengkap pelapor...',
    },
    {
      key: 'uraianSingkatKejadian',
      label: 'Uraian Singkat Kejadian',
      multiline: true,
      placeholder: 'Uraian singkat kronologis kejadian...',
    },
    {
      key: 'pasalYangDilanggar',
      label: 'Pasal Yang Dilanggar',
      placeholder: 'Contoh: Pasal 363 KUHP',
    },
    {
      key: 'tersangka',
      label: 'Tersangka',
      multiline: true,
      placeholder: 'Nama & identitas tersangka (atau dalam lidik)',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.03': [
    {
      key: 'tanggal',
      label: 'Tanggal',
      placeholder: 'YYYY-MM-DD',
    },
    {
      key: 'uraianTindakPidana',
      label: 'Uraian singkat tindak pidana dari pasal pidana yang dipersangkakan',
      multiline: true,
      placeholder: 'Uraian singkat tindak pidana dan pasal yang dipersangkakan...',
    },
    {
      key: 'spdp',
      label: 'SPDP',
      group: 'No. Pol',
      required: true,
      placeholder: 'Nomor SPDP (cth: SPDP/45/XII/2026/Ditreskrimum)',
    },
    {
      key: 'sppp',
      label: 'SPPP',
      group: 'No. Pol',
      placeholder: 'Nomor SPPP (jika ada)',
    },
    {
      key: 'identitasTersangka',
      label: 'Identitas Tersangka',
      group: 'TERSANGKA',
      multiline: true,
      placeholder: 'Nama, TTL, pekerjaan, dan alamat tersangka...',
    },
    {
      key: 'penasehatHukum',
      label: 'Penasehat Hukum',
      group: 'TERSANGKA',
      placeholder: 'Nama / kantor penasehat hukum (jika ada)',
    },
    {
      key: 'dasarPenyidikan',
      label: 'Dasar Penyidikan / Penghentian Penyidikan',
      multiline: true,
      placeholder: 'Contoh: LP/B/112/XII/2026 & SP.Sidik/45/XII/2026/Ditreskrimum',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.04': [
    {
      key: 'tanggal',
      label: 'Tanggal',
      placeholder: 'YYYY-MM-DD',
    },
    {
      key: 'dasarPanggilan',
      label: 'Dasar Panggilan / Perintah Membawa',
      required: true,
      multiline: true,
      placeholder: 'Contoh: LP/B/112/XII/2026 & S.Pgl/45/XII/2026/Ditreskrimum',
    },
    {
      key: 'tanggalJamMenghadap',
      label: 'Tanggal dan Jam Menghadap',
      placeholder: 'Contoh: 05 Jan 2027, Pukul 10.00 WIB',
    },
    {
      key: 'identitasDipanggil',
      label: 'Nama, Alamat & Pekerjaan Orang yang dipanggil',
      multiline: true,
      placeholder: 'Nama lengkap, alamat tempat tinggal, dan pekerjaan...',
    },
    {
      key: 'sebagai',
      label: 'Sebagai : Saksi / Tersangka',
      placeholder: 'Saksi / Tersangka',
    },
    {
      key: 'penyidik',
      label: 'Penyidik / Penyidik Pembantu',
      placeholder: 'Nama & pangkat penyidik / penyidik pembantu',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.05': [
    {
      key: 'tanggal',
      label: 'Tanggal',
      placeholder: 'YYYY-MM-DD',
    },
    {
      key: 'petugasMelaksanakan',
      label: 'Petugas yang melaksanakan',
      multiline: true,
      placeholder: 'Nama, pangkat & NRP petugas yang melaksanakan penangkapan',
    },
    {
      key: 'identitasDitangkap',
      label: 'Nama, Tempat / Tgl. Lahir, Pekerjaan, Kewarganegaraan dan alamat orang yang ditangkap',
      required: true,
      multiline: true,
      placeholder: 'Nama lengkap, TTL, pekerjaan, kewarganegaraan, dan alamat...',
    },
    {
      key: 'dasarPenangkapan',
      label: 'Dasar Penangkapan',
      multiline: true,
      placeholder: 'Contoh: LP/B/112/XII/2026 & SP.Kap/45/XII/2026/Ditreskrimum',
    },
    {
      key: 'yangMemerintahkan',
      label: 'Yang Memerintahkan',
      placeholder: 'Jabatan / nama pejabat yang memerintahkan',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.06': [
    {
      key: 'tanggal',
      label: 'Tanggal',
      placeholder: 'YYYY-MM-DD',
    },
    {
      key: 'suratPermintaanIzinGeledah',
      label: 'Surat Permintaan Izin Penggeledahan',
      group: 'Nomor & Tanggal',
      placeholder: 'Nomor & tanggal surat permintaan izin penggeledahan',
    },
    {
      key: 'suratPermintaanGeledah',
      label: 'Surat Permintaan Penggeledahan',
      group: 'Nomor & Tanggal',
      placeholder: 'Nomor & tanggal surat permintaan penggeledahan',
    },
    {
      key: 'petugasMelaksanakan',
      label: 'Petugas yang melaksanakan',
      multiline: true,
      placeholder: 'Nama, pangkat & NRP petugas yang melaksanakan penggeledahan',
    },
    {
      key: 'tempatAlamatDigeledah',
      label: 'Nama Tempat / Alamat Yang digeledah',
      multiline: true,
      placeholder: 'Nama tempat / alamat lokasi yang digeledah...',
    },
    {
      key: 'nomorLp',
      label: 'Nomor Laporan Polisi',
      group: 'Dasar Penggeledahan',
      required: true,
      placeholder: 'Contoh: LP/B/112/XII/2026/SPKT.DITRESKRIMUM/POLDA BANTEN',
    },
    {
      key: 'nomorPenetapanIzinGeledah',
      label: 'Nomor Surat Penetapan Izin Penggeledahan',
      group: 'Dasar Penggeledahan',
      placeholder: 'Nomor surat penetapan izin penggeledahan dari Pengadilan Negeri',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.07': [
    {
      key: 'tanggal',
      label: 'Tanggal',
      placeholder: 'YYYY-MM-DD',
    },
    {
      key: 'suratPermintaanIzin',
      label: 'Surat Permintaan Izin / Izin Khusus Penyitaan',
      group: 'Nomor & Tanggal',
      placeholder: 'Nomor & tanggal surat permintaan izin / izin khusus penyitaan',
    },
    {
      key: 'suratPerintahPermintaan',
      label: 'Surat Perintah Permintaan',
      group: 'Nomor & Tanggal',
      placeholder: 'Nomor & tanggal surat perintah permintaan',
    },
    {
      key: 'suratTandaPermintaan',
      label: 'Surat Tanda Permintaan',
      group: 'Nomor & Tanggal',
      placeholder: 'Nomor & tanggal surat tanda permintaan',
    },
    {
      key: 'petugasMelaksanakan',
      label: 'Petugas yang melaksanakan',
      multiline: true,
      placeholder: 'Nama, pangkat & NRP petugas yang melaksanakan penyitaan',
    },
    {
      key: 'tempatAlamatPenyitaan',
      label: 'Nama Tempat / Alamat Penyitaan',
      multiline: true,
      placeholder: 'Nama tempat / alamat lokasi penyitaan...',
    },
    {
      key: 'nomorLp',
      label: 'Nomor Laporan Polisi',
      group: 'Dasar Penyitaan',
      required: true,
      placeholder: 'Contoh: LP/B/112/XII/2026/SPKT.DITRESKRIMUM/POLDA BANTEN',
    },
    {
      key: 'nomorPenetapanIzin',
      label: 'Nomor Surat Penetapan Izin Penyitaan',
      group: 'Dasar Penyitaan',
      placeholder: 'Nomor surat penetapan izin penyitaan dari Pengadilan Negeri',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.08': [
    {
      key: 'spSidik',
      label: 'Surat Perintah Penyidikan',
      group: 'Nomor & Tanggal',
      required: true,
      placeholder: 'Contoh: SP.Sidik/45/XII/2026/Ditreskrimum, Tgl 22 Des 2026',
    },
    {
      key: 'spTugas',
      label: 'Surat Perintah Tugas',
      group: 'Nomor & Tanggal',
      placeholder: 'Contoh: Sprin.Gas/45/XII/2026/Ditreskrimum, Tgl 22 Des 2026',
    },
    {
      key: 'namaPangkatNrp',
      label: 'NAMA, PANGKAT, & NRP',
      multiline: true,
      placeholder:
        'Contoh:\n1. AKP Budi Santoso, S.H. / NRP 85010123\n2. BRIPKA Andi Wijaya / NRP 94080512',
    },
    {
      key: 'keperluan',
      label: 'KEPERLUAN',
      multiline: true,
      placeholder: 'Uraian keperluan surat perintah penyidikan & tugas...',
    },
    {
      key: 'lamanyaBertugas',
      label: 'LAMANYA BERTUGAS',
      placeholder: 'Contoh: 14 (empat belas) hari (22 Des 2026 s.d. 04 Jan 2027)',
    },
    {
      key: 'keterangan',
      label: 'KETERANGAN',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.08.A': [
    {
      key: 'spLidik',
      label: 'Surat Perintah Penyelidikan',
      group: 'Nomor & Tanggal',
      required: true,
      placeholder: 'Contoh: SP.Lidik/45/XII/2026/Ditreskrimum, Tgl 22 Des 2026',
    },
    {
      key: 'spTugas',
      label: 'Surat Perintah Tugas',
      group: 'Nomor & Tanggal',
      placeholder: 'Contoh: Sprin.Gas/45/XII/2026/Ditreskrimum, Tgl 22 Des 2026',
    },
    {
      key: 'namaPangkatNrp',
      label: 'NAMA, PANGKAT, & NRP',
      multiline: true,
      placeholder:
        'Contoh:\n1. IPTU Raka Pratama, S.Tr.K. / NRP 92040118\n2. BRIPKA Dimas Saputra / NRP 94080512',
    },
    {
      key: 'keperluan',
      label: 'KEPERLUAN',
      multiline: true,
      placeholder: 'Uraian keperluan surat perintah penyelidikan & tugas...',
    },
    {
      key: 'lamanyaBertugas',
      label: 'LAMANYA BERTUGAS',
      placeholder: 'Contoh: 14 (empat belas) hari (22 Des 2026 s.d. 04 Jan 2027)',
    },
    {
      key: 'keterangan',
      label: 'KETERANGAN',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.09': [
    {
      key: 'nama',
      label: 'Nama',
      required: true,
      placeholder: 'Nama lengkap tahanan',
    },
    {
      key: 'umurLk',
      label: 'Lk',
      group: 'Umur',
      placeholder: 'Umur Laki-laki (cth: 28 Th)',
    },
    {
      key: 'umurPr',
      label: 'Pr',
      group: 'Umur',
      placeholder: 'Umur Perempuan (cth: -)',
    },
    {
      key: 'perkaraPasal',
      label: 'Perkara dan Pasal Yang Dilanggar',
      multiline: true,
      placeholder: 'Contoh: Pencurian dengan pemberatan / Pasal 363 KUHP',
    },
    {
      key: 'alamat',
      label: 'Alamat',
      multiline: true,
      placeholder: 'Alamat lengkap tempat tinggal tahanan',
    },
    {
      key: 'nomorLp',
      label: 'Nomor Laporan Polisi (No. LP)',
      placeholder: 'Contoh: LP/B/112/XII/2026/SPKT.DITRESKRIMUM/POLDA BANTEN',
    },
    {
      key: 'nomorSsp',
      label: 'Nomor Surat Perintah Penahanan (No. SSP)',
      placeholder: 'Contoh: SP.Han/45/XII/2026/Ditreskrimum',
    },
    {
      key: 'noPermintaanPerpanjangan',
      label: 'No. Surat Permintaan Perpanjangan Penahanan',
      group: 'Perpanjangan Penahanan',
      placeholder: 'Nomor surat permintaan perpanjangan',
    },
    {
      key: 'noPerintahPerpanjangan',
      label: 'No. Surat Perintah Perpanjangan Penahanan',
      group: 'Perpanjangan Penahanan',
      placeholder: 'Nomor surat perintah perpanjangan',
    },
    {
      key: 'spPenangguhan',
      label: 'Surat Perintah Penangguhan Penahanan',
      placeholder: 'Nomor surat perintah penangguhan (jika ada)',
    },
    {
      key: 'noPengalihanJenis',
      label: 'No. Surat Perintah Pengalihan Jenis Penahanan',
      placeholder: 'Nomor surat pengalihan jenis penahanan (jika ada)',
    },
    {
      key: 'noPembantaran',
      label: 'No. Surat Perintah Pembantaran Tahanan',
      placeholder: 'Nomor surat pembantaran tahanan (jika ada)',
    },
    {
      key: 'noPengeluaran',
      label: 'Nomor Surat Pengeluaran Tahanan',
      placeholder: 'Nomor surat pengeluaran tahanan (jika ada)',
    },
    {
      key: 'tindakPidanaPasal',
      label: 'Tindak Pidana dan Pasal yang dipersangkakan',
      multiline: true,
      placeholder: 'Uraian tindak pidana & pasal yang dipersangkakan',
    },
    {
      key: 'tanggalMasuk',
      label: 'Masuk',
      group: 'Tanggal',
      placeholder: 'Contoh: 22-12-2026',
    },
    {
      key: 'tanggalKeluar',
      label: 'Keluar',
      group: 'Tanggal',
      placeholder: 'Contoh: 10-01-2027 / -',
    },
    {
      key: 'rumusSidikJari',
      label: 'Rumus Sidik Jari',
      placeholder: 'Rumus sidik jari tahanan',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.10': [
    {
      key: 'tanggalBerkasPerkara',
      label: 'Tanggal Berkas Perkara',
      placeholder: 'Contoh: 22 Desember 2026',
    },
    {
      key: 'nomorTglLp',
      label: 'Nomor & Tanggal Laporan Polisi',
      required: true,
      placeholder: 'Contoh: LP/B/112/XII/2026, Tgl 22 Des 2026',
    },
    {
      key: 'uraianPeristiwaPasal',
      label: 'Uraian singkat peristiwa dan Pasal yang dilanggar',
      multiline: true,
      placeholder: 'Uraian singkat peristiwa pidana dan pasal yang dilanggar...',
    },
    {
      key: 'korbanSaksi',
      label: 'Korban / Saksi',
      group: 'Nama, Tgl. Lahir / Umur, Pekerjaan dan Alamat',
      multiline: true,
      placeholder: 'Nama, Tgl. Lahir / Umur, Pekerjaan dan Alamat Korban / Saksi...',
    },
    {
      key: 'tersangka',
      label: 'Tersangka',
      group: 'Nama, Tgl. Lahir / Umur, Pekerjaan dan Alamat',
      multiline: true,
      placeholder: 'Nama, Tgl. Lahir / Umur, Pekerjaan dan Alamat Tersangka...',
    },
    {
      key: 'penyidik',
      label: 'Penyidik / Penyidik Pembantu',
      placeholder: 'Nama, pangkat & NRP Penyidik / Penyidik Pembantu',
    },
  ],
  'B.11': [
    {
      key: 'tanggalPenerimaanBp',
      label: 'Tanggal Penerimaan BP',
      placeholder: 'Contoh: 22 Desember 2026',
    },
    {
      key: 'nomorTglBpPpns',
      label: 'Nomor & Tanggal BP serta Nomor & Tanggal Surat Penyitaan dari PPNS',
      required: true,
      multiline: true,
      placeholder: 'Contoh: BP/12/XII/2026/PPNS & SP.Sita/10/XII/2026, Tgl 22 Des 2026',
    },
    {
      key: 'uraianTpPasal',
      label: 'Uraian Singkat TP & Pasal Yang Dilanggar',
      multiline: true,
      placeholder: 'Uraian singkat tindak pidana dan pasal yang dilanggar...',
    },
    {
      key: 'tersangka',
      label: 'Tersangka',
      multiline: true,
      placeholder: 'Nama, TTL, pekerjaan, dan alamat tersangka...',
    },
    {
      key: 'penyidikPns',
      label: 'Penyidik PNS',
      placeholder: 'Nama, NIP & instansi Penyidik PNS',
    },
    {
      key: 'nomorTglBpKejaksaan',
      label: 'Nomor & Tanggal Penerimaan BP dari Penyidik Polri Ke Kejaksaan',
      multiline: true,
      placeholder: 'Nomor & tanggal pengiriman / penerimaan BP ke Kejaksaan',
    },
    {
      key: 'tglNamaCapInstansi',
      label: 'Tgl. Nama Terang Cap & Tanda Tangan Dinas Instansi Yang Berwenang',
      multiline: true,
      placeholder: 'Tanggal, nama terang, cap & instansi yang berwenang',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.12': [
    {
      key: 'nomorTglBerkasPerkara',
      label: 'Nomor dan Tanggal Berkas Perkara',
      required: true,
      placeholder: 'Contoh: BP/45/XII/2026/Ditreskrimum, Tgl 22 Des 2026',
    },
    {
      key: 'tersangka',
      label: 'Tersangka',
      multiline: true,
      placeholder: 'Nama, TTL, pekerjaan, dan alamat tersangka...',
    },
    {
      key: 'barangBukti',
      label: 'Barang Bukti',
      multiline: true,
      placeholder: 'Daftar barang bukti yang dikirim...',
    },
    {
      key: 'tglNamaCapPenerima',
      label: 'Tanggal, Nama Terang tanda tangan dan Cap Dinas Instansi yang menerima',
      multiline: true,
      placeholder: 'Tanggal, nama terang, cap dinas instansi penerima...',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.13': [
    {
      key: 'jenisJumlahBb',
      label: 'Jenis & Jumlah Barang Bukti',
      group: 'Penerimaan',
      required: true,
      multiline: true,
      placeholder: 'Contoh: 1 (satu) unit sepeda motor Honda Beat warna hitam...',
    },
    {
      key: 'noTglStp',
      label: 'No. & Tanggal Surat Tanda Penerimaan',
      group: 'Penerimaan',
      placeholder: 'Contoh: STP/45/XII/2026/Ditreskrimum, Tgl 22 Des 2026',
    },
    {
      key: 'namaTersangka',
      label: 'Nama Tersangka',
      group: 'Penerimaan',
      placeholder: 'Nama tersangka',
    },
    {
      key: 'namaPemilik',
      label: 'Nama Pemilik',
      group: 'Penerimaan',
      placeholder: 'Nama pemilik barang bukti',
    },
    {
      key: 'tanggalPenitipan',
      label: 'Tanggal',
      group: 'Penitipan / Penyimpanan',
      placeholder: 'Tanggal penitipan / penyimpanan',
    },
    {
      key: 'yangMenerimaPenitipan',
      label: 'Yang Menerima Penitipan Penyimpanan',
      group: 'Penitipan / Penyimpanan',
      placeholder: 'Nama, pangkat & jabatan penerima',
    },
    {
      key: 'dasarPenitipan',
      label: 'Dasar Penitipan / Penyimpanan',
      group: 'Penitipan / Penyimpanan',
      placeholder: 'Dasar surat penitipan / penyimpanan',
    },
    {
      key: 'yangMenitipkanPenitipan',
      label: 'Yang Menitipkan',
      group: 'Penitipan / Penyimpanan',
      placeholder: 'Nama, pangkat & jabatan yang menitipkan',
    },
    {
      key: 'kepadaSiapa',
      label: 'Kepada Siapa',
      group: 'Pengiriman',
      placeholder: 'Tujuan pengiriman barang bukti',
    },
    {
      key: 'yangMenitipkanPengiriman',
      label: 'Yang Menitipkan',
      group: 'Pengiriman',
      placeholder: 'Nama pihak yang menitipkan saat pengiriman',
    },
    {
      key: 'tanggalPengiriman',
      label: 'Tanggal',
      group: 'Pengiriman',
      placeholder: 'Tanggal pengiriman',
    },
    {
      key: 'olehSiapa',
      label: 'Oleh Siapa',
      group: 'Pengiriman',
      placeholder: 'Nama petugas pengirim',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.14': [
    {
      key: 'nomorTglLp',
      label: 'Nomor & Tanggal Laporan Polisi',
      required: true,
      placeholder: 'Contoh: LP/B/112/XII/2026, Tgl 22 Des 2026',
    },
    {
      key: 'tglJamTempatDitemukan',
      label: 'Tanggal / Jam / Tempat ditemukan barang',
      multiline: true,
      placeholder: 'Tanggal, jam, dan lokasi ditemukannya barang temuan...',
    },
    {
      key: 'diserahkanOlehSiapa',
      label: 'Diserahkan Oleh Siapa',
      placeholder: 'Nama / identitas pihak yang menyerahkan barang temuan',
    },
    {
      key: 'macamJumlahBarang',
      label: 'Macam dan Jumlah Barang Temuan',
      multiline: true,
      placeholder: 'Jenis, merk, dan jumlah barang temuan...',
    },
    {
      key: 'petugasMenerima',
      label: 'Petugas Yang Menerima',
      placeholder: 'Nama, pangkat & NRP petugas yang menerima',
    },
    {
      key: 'tempatPenyimpanan',
      label: 'Tempat Penyimpanan',
      placeholder: 'Lokasi / gudang penyimpanan barang temuan',
    },
    {
      key: 'diserahkanKembali',
      label: 'Diserahkan kembali kepada siapa berdasarkan tanggal berita acara penyerahan kembali barang temuan',
      multiline: true,
      placeholder: 'Nama penerima & nomor/tanggal berita acara penyerahan kembali',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.15': [
    {
      key: 'pelaporNoTglLp',
      label: 'Pelapor No. & Tanggal Lapor Polisi',
      required: true,
      multiline: true,
      placeholder: 'Contoh: Sdr. Agus / LP/B/112/XII/2026, Tgl 22 Des 2026',
    },
    {
      key: 'uraianSingkatKejadian',
      label: 'Uraian Singkat Kejadian',
      multiline: true,
      placeholder: 'Uraian singkat kronologis kejadian...',
    },
    {
      key: 'pasalYangDilanggar',
      label: 'Pasal Yang Dilanggar',
      placeholder: 'Contoh: Pasal 363 KUHP',
    },
    {
      key: 'orangYangDicari',
      label: 'Orang yang Dicari',
      group: 'Ciri - ciri Identitas',
      multiline: true,
      placeholder: 'Nama, alias, usia, tinggi badan, ciri fisik, alamat terakhir...',
    },
    {
      key: 'barangYangDicari',
      label: 'Barang yang Dicari',
      group: 'Ciri - ciri Identitas',
      multiline: true,
      placeholder: 'Jenis barang, merk, nomor rangka/seri, ciri khusus...',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.16': [
    {
      key: 'tanggalSuratPermintaan',
      label: 'Tanggal Surat Permintaan',
      placeholder: 'Contoh: 22 Desember 2026',
    },
    {
      key: 'identitasKorban',
      label: 'Identitas Korban',
      required: true,
      multiline: true,
      placeholder: 'Nama, umur, jenis kelamin, pekerjaan, dan alamat korban...',
    },
    {
      key: 'noDanTanggal',
      label: 'No. dan Tanggal',
      placeholder: 'Contoh: B/112/XII/2026/Ditreskrimum, Tgl 22 Des 2026',
    },
    {
      key: 'uraianSingkatKejadian',
      label: 'Uraian Singkat Kejadian',
      multiline: true,
      placeholder: 'Uraian singkat kronologis kejadian...',
    },
    {
      key: 'pemeriksaanLuka',
      label: 'Luka',
      group: 'Permintaan Pemeriksaan',
      placeholder: 'Ya / Tidak / Keterangan pemeriksaan luka',
    },
    {
      key: 'pemeriksaanPerkosaanZinah',
      label: 'Korban Perkosaan / Zinah',
      group: 'Permintaan Pemeriksaan',
      placeholder: 'Ya / Tidak / Keterangan pemeriksaan',
    },
    {
      key: 'pemeriksaanMayat',
      label: 'Mayat',
      group: 'Permintaan Pemeriksaan',
      placeholder: 'Ya / Tidak / Keterangan pemeriksaan mayat',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.17': [
    {
      key: 'tanggalSuratPermintaan',
      label: 'Tanggal Surat Permintaan',
      placeholder: 'Contoh: 22 Desember 2026',
    },
    {
      key: 'identitasTersangkaSaksi',
      label: 'Identitas Tersangka / Saksi',
      required: true,
      multiline: true,
      placeholder: 'Nama, TTL, pekerjaan, dan alamat Tersangka / Saksi...',
    },
    {
      key: 'noDanTanggal',
      label: 'No dan Tanggal',
      placeholder: 'Contoh: B/112/XII/2026/Ditreskrimum, Tgl 22 Des 2026',
    },
    {
      key: 'uraianSingkatKejadian',
      label: 'Uraian Singkat Kejadian',
      multiline: true,
      placeholder: 'Uraian singkat kronologis kejadian...',
    },
    {
      key: 'penerimaanNo',
      label: 'No.',
      group: 'Penerimaan',
      placeholder: 'Nomor surat / agenda penerimaan',
    },
    {
      key: 'penerimaanTglSurat',
      label: 'Tgl. Surat',
      group: 'Penerimaan',
      placeholder: 'Tanggal surat penerimaan',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
  'B.18': [
    {
      key: 'tanggal',
      label: 'TANGGAL',
      placeholder: 'YYYY-MM-DD',
    },
    {
      key: 'nomorSurat',
      label: 'Nomor Surat',
      placeholder: 'Contoh: B/18/1839/XII/2026',
    },
    {
      key: 'kepada',
      label: 'Kepada',
      placeholder: 'Nama penerima SP2HP (Pelapor / Kuasa Hukum)',
    },
    {
      key: 'perihal',
      label: 'Perihal',
      placeholder: 'Contoh: SP2HP Ke-1 / Pemberitahuan Perkembangan Hasil Penyidikan',
    },
    {
      key: 'nomorLp',
      label: 'LAPORAN POLISI',
      required: true,
      placeholder: 'Contoh: LP/B/16/I/2026/SPKT.DITRESKRIMUM/POLDA BANTEN',
    },
    {
      key: 'penyidik',
      label: 'PENYIDIK',
      placeholder: 'Subdit / Unit / Nama Penyidik (cth: Sub 3 Unit 3)',
    },
  ],
  'B.19': [
    {
      key: 'laporanInfoLp',
      label: 'Laporan Informasi / Laporan Polisi',
      required: true,
      placeholder: 'Contoh: LP/B/112/XII/2026/SPKT.DITRESKRIMUM/POLDA BANTEN',
    },
    {
      key: 'korban',
      label: 'Korban',
      placeholder: 'Nama & identitas korban',
    },
    {
      key: 'terlaporTersangka',
      label: 'Terlapor / Tersangka',
      placeholder: 'Nama & identitas terlapor / tersangka',
    },
    {
      key: 'paraPihakTerkait',
      label: 'Para Pihak Yang Terkait',
      multiline: true,
      placeholder: 'Nama / pihak lain yang terkait dalam penyelesaian RJ...',
    },
    {
      key: 'sprinLidikSidik',
      label: 'Surat Perintah Lidik / Sidik',
      placeholder: 'Nomor & tanggal Sprin Lidik / Sprin Sidik',
    },
    {
      key: 'spdp',
      label: 'SPDP',
      placeholder: 'Nomor & tanggal SPDP (jika ada)',
    },
    {
      key: 'sp3Sp2lid',
      label: 'SP3 / SP2LID',
      placeholder: 'Nomor & tanggal SP3 / SP2LID',
    },
    {
      key: 'syaratKeadilanRestoratif',
      label: 'Syarat Keadilan Restoratif',
      multiline: true,
      placeholder: 'Pemenuhan syarat materiil & formil (perdamaian, pemulihan hak, dll.)',
    },
    {
      key: 'keterangan',
      label: 'Keterangan',
      multiline: true,
      placeholder: 'Keterangan tambahan...',
    },
  ],
};

export function getBookSchema(bookCode: string): RegisterColumnDef[] | null {
  return CUSTOM_BOOK_SCHEMAS[bookCode as RegisterBookCode] || null;
}

export function isGroupedSpBook(bookCode: string): boolean {
  return bookCode === 'B.08' || bookCode === 'B.08.A';
}
