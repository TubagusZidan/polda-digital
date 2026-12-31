import React from 'react';
import { Database, FileSpreadsheet, FileText, Menu, Plus, Search, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { ViewRoute } from '../types/archive';

interface TopbarProps {
  activeRoute: ViewRoute;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenMobileMenu: () => void;
  onOpenUpload: () => void;
  onOpenSettings: () => void;
  onExportExcel: () => void;
  onExportPdf: () => void;
}

const ROUTE_TITLES: Record<ViewRoute, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard Ringkasan',
    subtitle: 'Statistik & aktivitas terbaru ruang arsip BINOPS Ditreskrimum Polda Banten',
  },
  register: {
    title: 'Buku Register (B.01 – B.19)',
    subtitle: 'Pencatatan Nomor LP, Pelapor, Terlapor, Penyidik, Subdit, Unit, Pasal & Jenis Kasus',
  },
  all: {
    title: 'Semua Arsip Digital',
    subtitle: 'Seluruh dokumen, surat dinas, foto dokumentasi, video, dan file terkompresi',
  },
  dokumen: {
    title: 'Dokumen & Surat Dinas',
    subtitle: 'Arsip PDF, Word, Excel, PowerPoint, LP, dan Surat Telegram',
  },
  foto: {
    title: 'Galeri Foto Dokumentasi',
    subtitle: 'Arsip visual kegiatan operasional, apel, supervisi, dan gelar perkara',
  },
  video: {
    title: 'Arsip Video Rekaman',
    subtitle: 'Rekaman briefing, dokumentasi kegiatan, dan video pendukung tugas',
  },
  rahasia: {
    title: 'Arsip Klasifikasi Rahasia',
    subtitle: 'Akses terbatas khusus 1 pemegang arsip resmi — setiap akses tercatat di log audit',
  },
  audit: {
    title: 'Log Audit Aktivitas',
    subtitle: 'Jejak riwayat lengkap login, unggah, sunting, unduh, dan penghapusan arsip',
  },
  settings: {
    title: 'Akun Resmi & Konfigurasi Firebase',
    subtitle: 'Manajemen 1 akun pemegang arsip resmi, aturan keamanan, dan koneksi Firebase',
  },
};

export const Topbar: React.FC<TopbarProps> = ({
  activeRoute,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  onOpenUpload,
  onOpenSettings,
  onExportExcel,
  onExportPdf,
}) => {
  const { isDemoMode } = useAuth();
  const meta = ROUTE_TITLES[activeRoute];

  return (
    <header className="sticky top-0 z-10 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
      {isDemoMode && (
        <div className="bg-amber-50 border-b border-amber-200/80 px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-900">
          <div className="flex items-center gap-2 font-medium">
            <Database className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              <strong>Mode Simulasi Lokal:</strong> Kredensial Firebase di file{' '}
              <code className="font-mono bg-amber-100/80 px-1 rounded">.env</code> belum diisi.
              Anda tetap dapat mencoba unggah &amp; kelola file secara lokal.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="font-bold underline underline-offset-2 text-amber-900 hover:text-amber-700 cursor-pointer"
          >
            Panduan Koneksi Firebase →
          </button>
        </div>
      )}

      <div className="px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 -ml-1 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            aria-label="Buka menu navigasi"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
              {meta.title}
            </h1>
            <p className="text-xs text-slate-500 truncate hidden sm:block">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Quick search */}
          <div className="relative hidden md:block w-56 xl:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari judul, No. LP/surat, tag..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25 transition"
            />
          </div>

          <button
            type="button"
            onClick={onExportExcel}
            title="Unduh Rekap Excel (.xlsx) — Data Tetap Asli"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-2 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Excel</span>
          </button>

          <button
            type="button"
            onClick={onExportPdf}
            title="Unduh Rekap PDF (.pdf) — Data Tetap Asli"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-800 text-xs font-semibold px-3 py-2 transition cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">PDF</span>
          </button>

          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] hover:bg-[#142847] text-white text-xs font-semibold px-3.5 py-2 shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#D9B441]" />
            <span className="hidden sm:inline">Unggah</span>
          </button>

          <div
            className="hidden 2xl:flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800"
            title="Portal dikunci hanya untuk 1 akun polisi pemegang arsip"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            1/1 Pemegang Arsip
          </div>
        </div>
      </div>
    </header>
  );
};
