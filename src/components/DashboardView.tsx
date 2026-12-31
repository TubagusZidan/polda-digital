import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  FileArchive,
  FileText,
  Film,
  HardDrive,
  Image as ImageIcon,
  Plus,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { ARCHIVE_CATEGORIES, CLASSIFICATION_META } from '../config/constants';
import { AUTHORIZED_OFFICERS } from '../config/officers';
import { useAuth } from '../context/AuthContext';
import type { ArchiveItem, AuditLog, ViewRoute } from '../types/archive';
import { formatBytes, formatRelativeTimeID } from '../utils/format';
import { ClassificationBadge, MediaTypeBadge } from './ClassificationBadge';
import { BinopsEmblem, PoliceShieldWatermark } from './BinopsEmblem';

interface DashboardViewProps {
  archives: ArchiveItem[];
  auditLogs: AuditLog[];
  onNavigate: (route: ViewRoute) => void;
  onOpenUpload: () => void;
  onPreviewArchive: (item: ArchiveItem) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  archives,
  auditLogs,
  onNavigate,
  onOpenUpload,
  onPreviewArchive,
}) => {
  const { officer } = useAuth();

  const stats = useMemo(() => {
    const dokumen = archives.filter((a) => a.mediaType === 'dokumen').length;
    const foto = archives.filter((a) => a.mediaType === 'foto').length;
    const video = archives.filter((a) => a.mediaType === 'video').length;
    const file = archives.filter((a) => a.mediaType === 'file').length;
    const totalBytes = archives.reduce((sum, a) => sum + (a.fileSize || 0), 0);
    const rahasia = archives.filter((a) => a.classification === 'RAHASIA').length;
    const terbatas = archives.filter((a) => a.classification === 'TERBATAS').length;
    const biasa = archives.filter((a) => a.classification === 'BIASA').length;

    const byCategory = ARCHIVE_CATEGORIES.map((cat) => ({
      category: cat,
      count: archives.filter((a) => a.category === cat).length,
    })).sort((a, b) => b.count - a.count);

    const byOfficer = AUTHORIZED_OFFICERS.map((off) => ({
      officer: off,
      count: archives.filter((a) => a.uploadedByEmail.toLowerCase() === off.email).length,
    }));

    return { dokumen, foto, video, file, totalBytes, rahasia, terbatas, biasa, byCategory, byOfficer };
  }, [archives]);

  const recentArchives = archives.slice(0, 5);
  const recentLogs = auditLogs.slice(0, 6);

  // Firebase free Spark storage reference = 5 GB (for visual gauge only)
  const quotaBytes = 5 * 1024 * 1024 * 1024;
  const quotaPercent = Math.min(100, Math.max(1.5, (stats.totalBytes / quotaBytes) * 100));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Institutional Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0A1628] via-[#102442] to-[#17335D] text-white p-6 sm:p-7 shadow-md shadow-navy-900/10">
        <div className="absolute inset-0 bg-police-grid opacity-35 pointer-events-none" />
        <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">
          <PoliceShieldWatermark className="w-40 h-44 text-[#E8CF78] opacity-[0.08]" />
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-72 bg-gradient-to-l from-[#C59B27]/15 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <BinopsEmblem className="w-14 h-14 sm:w-16 sm:h-16 md:w-[72px] md:h-[72px]" />
            <div className="min-w-0 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E8CF78]">
                Bagbinopsnal • Ditreskrimum Polda Banten
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1">
                Selamat Datang dan Bertugas Bagbinopsnal
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
                {officer?.role}. Seluruh dokumen, foto, dan video ruangan tersusun rapi dengan
                kontrol akses eksklusif hanya untuk 1 pemegang arsip resmi.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#C59B27] text-[#07111F] font-bold text-xs sm:text-sm px-4 py-2.5 shadow transition cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              Unggah Arsip
            </button>
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C59B27]/50 bg-[#C59B27]/15 hover:bg-[#C59B27]/25 text-[#E8CF78] font-semibold text-xs sm:text-sm px-4 py-2.5 transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Buku Register
            </button>
            <button
              type="button"
              onClick={() => onNavigate('all')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 hover:bg-white/10 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 transition cursor-pointer"
            >
              Lihat Semua
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('all')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-[#C59B27] hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A1628] text-[#D9B441] flex items-center justify-center">
              <FileArchive className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-400 group-hover:text-[#A67C14]">
              Total →
            </span>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
            {archives.length}
          </p>
          <p className="text-xs font-medium text-slate-500 mt-1">Total Arsip Tersimpan</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('dokumen')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-400 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-400 group-hover:text-blue-600">
              +{stats.file} file lain
            </span>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
            {stats.dokumen}
          </p>
          <p className="text-xs font-medium text-slate-500 mt-1">Dokumen &amp; Surat</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('foto')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-teal-400 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center">
              <ImageIcon className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-400 group-hover:text-teal-600">
              Galeri →
            </span>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
            {stats.foto}
          </p>
          <p className="text-xs font-medium text-slate-500 mt-1">Foto Dokumentasi</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('video')}
          className="text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-indigo-400 hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center">
              <Film className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-400 group-hover:text-indigo-600">
              Putar →
            </span>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">
            {stats.video}
          </p>
          <p className="text-xs font-medium text-slate-500 mt-1">Video Rekaman</p>
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Archives Table */}
        <div className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Arsip Terbaru Diunggah</h3>
              <p className="text-xs text-slate-500">Klik baris arsip untuk melihat pratinjau lengkap</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('all')}
              className="text-xs font-semibold text-[#1E3A64] hover:text-[#A67C14] flex items-center gap-1 cursor-pointer"
            >
              Semua Arsip <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {recentArchives.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Belum ada arsip tersimpan. Klik <strong>Unggah Arsip</strong> untuk memulai.
              </div>
            ) : (
              recentArchives.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onPreviewArchive(item)}
                  className="w-full text-left px-5 py-3.5 hover:bg-slate-50/90 transition flex items-center gap-4 cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                    {item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FileText className="w-5 h-5 text-slate-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                      <span className="font-mono text-[10px] font-semibold text-slate-500">
                        {item.archiveNumber}
                      </span>
                      <ClassificationBadge level={item.classification} />
                    </div>
                    <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {item.uploadedByRank} • {formatBytes(item.fileSize)} •{' '}
                      {formatRelativeTimeID(item.uploadedAt)}
                    </p>
                  </div>
                  <div className="hidden sm:block shrink-0">
                    <MediaTypeBadge type={item.mediaType} />
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Side Analytics Cards */}
        <div className="space-y-6">
          {/* Storage & Classification */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <HardDrive className="w-4 h-4 text-[#C59B27]" />
                  Kapasitas Penyimpanan
                </span>
                <span className="font-mono text-xs font-bold text-slate-900">
                  {formatBytes(stats.totalBytes)}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0A1628] via-[#1E3A64] to-[#C59B27]"
                  style={{ width: `${quotaPercent}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5">
                Referensi kuota Firebase Storage: 5 GB (paket dasar)
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-800 inline-flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  Klasifikasi Keamanan
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('rahasia')}
                  className="text-[11px] font-semibold text-rose-700 hover:underline cursor-pointer"
                >
                  Arsip Rahasia →
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { level: 'BIASA', count: stats.biasa },
                    { level: 'TERBATAS', count: stats.terbatas },
                    { level: 'RAHASIA', count: stats.rahasia },
                  ] as const
                ).map(({ level, count }) => {
                  const meta = CLASSIFICATION_META[level];
                  return (
                    <div
                      key={level}
                      className={`rounded-xl border p-2.5 text-center ${meta.bgClass} ${meta.borderClass}`}
                    >
                      <p className={`text-lg font-extrabold tabular-nums ${meta.textClass}`}>
                        {count}
                      </p>
                      <p className={`text-[10px] font-bold ${meta.textClass}`}>{level}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 1 Authorized Officer Card */}
            <div className="pt-4 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 mb-3">
                <Users className="w-4 h-4 text-[#1E3A64]" />
                Pemegang Arsip Resmi (1 Akun)
              </span>
              <div className="space-y-2.5">
                {stats.byOfficer.map(({ officer: off, count }) => (
                  <div
                    key={off.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-100 px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-lg bg-[#0A1628] text-[#D9B441] text-[10px] font-bold flex items-center justify-center shrink-0">
                        {off.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">{off.name}</p>
                        <p className="text-[10px] font-mono text-slate-500 truncate">{off.email}</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#0A1628] bg-white border border-slate-200 px-2 py-0.5 rounded-md shrink-0">
                      {count} arsip
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Category Distribution & Recent Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Distribusi per Kategori</h3>
          <p className="text-xs text-slate-500 mb-4">Pengelompokan arsip ruangan BINOPS Ditreskrimum</p>
          <div className="space-y-3">
            {stats.byCategory.map(({ category, count }) => {
              const pct = archives.length > 0 ? Math.round((count / archives.length) * 100) : 0;
              return (
                <div key={category}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">{category}</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {count} <span className="text-slate-400 font-normal">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#1E3A64] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Aktivitas Terakhir</h3>
              <p className="text-xs text-slate-500">Rekam jejak pemegang arsip ruangan</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="text-xs font-semibold text-[#1E3A64] hover:text-[#A67C14] flex items-center gap-1 cursor-pointer"
            >
              Log Lengkap <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {recentLogs.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">Belum ada aktivitas tercatat.</p>
            ) : (
              recentLogs.map((log) => (
                <div key={log.id} className="flex items-start gap-3 text-xs">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-slate-800 leading-snug">
                      <span className="font-semibold">{log.actorRank}</span>{' '}
                      <span className="inline-block font-mono text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 mx-0.5">
                        {log.action}
                      </span>{' '}
                      <span className="text-slate-600">{log.targetTitle || log.detail}</span>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {formatRelativeTimeID(log.timestamp)} • {log.actorName}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
