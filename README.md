# SIP-ARSIP BINOPS — Ditreskrimum Polda Banten

Aplikasi web **Sistem Informasi Pengarsipan Digital** untuk ruangan **BINOPS Ditreskrimum Polda Banten** berbasis **React + TypeScript + Tailwind CSS + Firebase** (Authentication, Cloud Firestore, dan Firebase Storage).

Portal login dan aturan database **dikunci ketat hanya untuk 1 akun polisi pemegang arsip resmi** (tidak ada pendaftaran mandiri).

## Fitur Utama

- **Portal Login Eksklusif 1 Pemegang Arsip**:
  - Registrasi mandiri ditutup.
  - Divalidasi di **3 lapisan**: Gerbang Login Frontend (`src/config/officers.ts`), **Firestore Security Rules** (`firestore.rules`), dan **Firebase Storage Security Rules** (`storage.rules`).
- **Arsip Multi-Format**:
  - **Dokumen & Surat**: PDF, Word (DOC/DOCX), Excel (XLS/XLSX), PowerPoint (PPT/PPTX), TXT, CSV.
  - **Foto Dokumentasi**: JPG, JPEG, PNG, WEBP, GIF (dengan galeri pratinjau resolusi tinggi).
  - **Video Rekaman**: MP4, WEBM, MOV, MKV (batas hingga 100 MB, dengan pemutar video langsung).
  - **Berkas Lainnya**: ZIP, RAR, 7Z.
- **Metadata Standar Kepolisian**:
  - Judul arsip, Nomor Arsip / Nomor LP / Nomor Surat, Kategori Ruangan (`Laporan Polisi (LP)`, `Surat Masuk / Keluar`, `Gakkum & Penyidikan`, `Analisis & Evaluasi`, `Opsnal & Rencana Giat`, `Renmin & Administrasi`, `Dokumentasi Kegiatan`), Tingkat Klasifikasi (`BIASA`, `TERBATAS`, `RAHASIA`), Tanggal Dokumen, Tag, dan Keterangan.
- **Pencarian, Filter, Tampilan Grid & Tabel Register**:
  - Cari cepat berdasarkan judul, nomor LP/surat, tag, nama file, maupun nama/NRP petugas.
  - Filter berdasarkan kategori, klasifikasi keamanan, jenis media, dan petugas pengunggah.
  - Ekspor rekap register arsip ke **CSV / Microsoft Excel**.
- **Chatbot AI Asisten Arsip BINOPS**:\n  - Menjawab pertanyaan umum tentang kegunaan website, jenis laporan/arsip, cara unggah, pencarian, klasifikasi keamanan, hak akses, Log Audit, unduh/rekap, dan kendala teknis.\n  - Dapat mencari metadata arsip dan ringkasan berdasarkan data yang tersedia di sesi pengguna.\n  - Jika Gemini API tidak dikonfigurasi, chatbot tetap menjawab FAQ melalui basis pengetahuan lokal.\n- **Log Audit Aktivitas (Immutable)**:
  - Mencatat setiap `LOGIN`, `LOGOUT`, `UPLOAD`, `UPDATE`, `VIEW`, `DOWNLOAD`, dan `DELETE` beserta nama, pangkat, NRP petugas, dan stempel waktu.
- **Mode Simulasi Lokal Otomatis**:
  - Sebelum file `.env` Firebase diisi, aplikasi otomatis berjalan menggunakan IndexedDB lokal agar Anda dapat langsung mencoba seluruh alur unggah, pratinjau, edit, dan hapus file.

---

## Cara Menjalankan di Komputer Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:5173`.

### Akun Simulasi Lokal (hanya aktif saat kredensial Firebase belum diisi)
- **Pemegang Arsip Tunggal**: `petugas1.binops@poldabanten.polri.go.id` / `BinopsBanten1#`

*(Panel akun demo otomatis hilang ketika kredensial Firebase produksi sudah diisi di `.env`.)*

---

## Cara Menghubungkan ke Firebase Asli (Produksi)

1. **Buat Project Firebase**
   - Buka [Firebase Console](https://console.firebase.google.com/) → **Add project** (contoh: `arsip-binops-poldabanten`).

2. **Aktifkan Firebase Authentication (TEPAT 1 Akun Pemegang Arsip)**
   - Menu **Build → Authentication → Sign-in method → Email/Password → Enable**.
   - Buka tab **Users → Add user** dan tambahkan **hanya 1 email & kata sandi pemegang arsip resmi BINOPS**.
   - Jangan aktifkan registrasi mandiri di aplikasi.

3. **Aktifkan Cloud Firestore & Firebase Storage**
   - Menu **Build → Firestore Database → Create database** (pilih lokasi `asia-southeast2` Jakarta agar akses cepat).
   - Menu **Build → Storage → Get started**.

4. **Terapkan Aturan Keamanan 1 Pemegang Arsip**
   - Buka file `firestore.rules`, ganti email placeholder dengan email asli pemegang arsip BINOPS, lalu publikasikan ke tab **Firestore → Rules** (atau deploy via `firebase deploy --only firestore:rules`).
   - Buka file `storage.rules`, ganti email yang sama persis, lalu publikasikan ke tab **Storage → Rules** (atau deploy via `firebase deploy --only storage`).

5. **Hubungkan Konfigurasi Firebase**
   - **Cara Cepat**: Masuk ke menu **Akun & Firebase** di aplikasi, lalu tempel kode `firebaseConfig` dari **Project Settings → General → Your apps → Web app (`</>`)** dan klik **Hubungkan ke Firebase Sekarang**.
   - **Atau via `.env`**: Salin `.env.example` menjadi `.env`, isi `firebaseConfig` dan identitas pemegang arsip, lalu jalankan ulang `npm run dev`.

6. **Deploy ke Firebase Hosting (Opsional)**
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init   # pilih project yang sudah dibuat (pertahankan firebase.json yang ada)
   npm run build
   firebase deploy
   ```

---

## Struktur File Penting

- `src/config/firebase.ts` — Inisialisasi Firebase SDK & deteksi mode produksi/simulasi.
- `src/config/officers.ts` — Daftar terkunci tepat 2 petugas resmi ruangan BINOPS.
- `src/services/archiveService.ts` — Operasi CRUD arsip, upload ke Firebase Storage, dan pencatatan Log Audit.
- `firestore.rules` — Aturan keamanan Cloud Firestore khusus 2 email petugas resmi & log audit immutable.
- `storage.rules` — Aturan keamanan Firebase Storage (tipe file & batas ukuran: 25 MB dokumen/foto, 100 MB video).


## Catatan Chatbot AI dan Privasi

- FAQ umum dijawab melalui basis pengetahuan lokal di `src/services/chatbotService.ts`.
- Jika `VITE_GEMINI_API_KEY` diisi, pertanyaan serta ringkasan metadata arsip dan Log Audit dikirim dari browser ke layanan Gemini untuk menghasilkan jawaban. Jangan gunakan mode ini untuk arsip sensitif sebelum ada persetujuan/kebijakan instansi dan peninjauan keamanan.
- Variabel dengan awalan `VITE_` dimasukkan ke bundle frontend dan dapat terlihat oleh pengunjung situs. Untuk penggunaan produksi, pindahkan pemanggilan Gemini ke backend/serverless function dan simpan API key sebagai environment variable server-side (misalnya `GEMINI_API_KEY`, tanpa awalan `VITE_`).
- Chatbot memberi panduan penggunaan aplikasi; chatbot tidak menggantikan prosedur resmi pelaporan, penanganan perkara, atau penetapan kewenangan akses.
