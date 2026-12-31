import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Download,
  ExternalLink,
  FileArchive,
  FileText,
  Film,
  HardDrive,
  Pencil,
  ShieldAlert,
  Tag,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { resolveArchiveFileUrl } from '../services/archiveService';
import type { ArchiveItem } from '../types/archive';
import { formatBytes, formatDateID, formatDateTimeID, getFileExtension } from '../utils/format';
import { ClassificationBadge, MediaTypeBadge } from './ClassificationBadge';

interface PreviewModalProps {
  item: ArchiveItem | null;
  onClose: () => void;
  onEdit: (item: ArchiveItem) => void;
  onDelete: (item: ArchiveItem) => void;
  onDownload: (item: ArchiveItem, resolvedUrl?: string) => void;
}

export const PreviewModal: React.FC<PreviewModalProps> = ({
  item,
  onClose,
  onEdit,
  onDelete,
  onDownload,
}) => {
  const [resolvedUrl, setResolvedUrl] = useState<string>('');
  const [loadingUrl, setLoadingUrl] = useState(false);

  useEffect(() => {
    if (!item) return;
    let active = true;
    setLoadingUrl(true);
    resolveArchiveFileUrl(item)
      .then((url) => {
        if (active) setResolvedUrl(url);
      })
      .finally(() => {
        if (active) setLoadingUrl(false);
      });
    return () => {
      active = false;
    };
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const isPdf = item.mimeType === 'application/pdf' || item.fileName.toLowerCase().endsWith('.pdf');
  const isRealVideo =
    item.mediaType === 'video' && !item.isDemoSample && Boolean(resolvedUrl);
  const isRealPdf = isPdf && !item.isDemoSample && Boolean(resolvedUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-6xl max-h-[92vh] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col lg:flex-row animate-fade-in-up">
        {/* Left Visual Preview Stage */}
        <div className="flex-1 bg-[#07111F] min-h-[280px] lg:min-h-[540px] flex flex-col relative">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2 text-white">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-[11px] font-bold bg-white/10 border border-white/15 px-2 py-0.5 rounded-md text-[#E8CF78]">
                {getFileExtension(item.fileName)}
              </span>
              <span className="text-xs text-slate-300 truncate">{item.fileName}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Tutup pratinjau"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
            {loadingUrl ? (
              <div className="text-xs text-slate-400">Memuat pratinjau file...</div>
            ) : item.mediaType === 'foto' ? (
              <img
                src={resolvedUrl || item.thumbnailUrl}
                alt={item.title}
                className="max-h-[70vh] w-auto rounded-lg shadow-2xl object-contain"
              />
            ) : isRealVideo ? (
              <video
                src={resolvedUrl}
                controls
                playsInline
                className="max-h-[70vh] w-full rounded-lg bg-black shadow-2xl"
              />
            ) : item.mediaType === 'video' && item.thumbnailUrl ? (
              <div className="text-center space-y-3 max-w-2xl">
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  className="w-full rounded-xl border border-white/10 shadow-2xl"
                />
                <p className="text-xs text-amber-300/90 bg-amber-500/10 border border-amber-400/25 rounded-lg px-3 py-2 inline-block">
                  Ini adalah sampul contoh Mode Simulasi. Unggah file video MP4/WEBM Anda sendiri
                  untuk memutar video langsung di sini.
                </p>
              </div>
            ) : isRealPdf ? (
              <iframe
                src={resolvedUrl}
                title={item.title}
                className="w-full h-[68vh] rounded-lg bg-white border border-white/10"
              />
            ) : item.thumbnailUrl ? (
              <div className="text-center space-y-3 max-w-2xl">
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  className="w-full rounded-xl border border-white/10 shadow-2xl"
                />
                {item.isDemoSample && (
                  <p className="text-xs text-slate-300/90 bg-white/5 border border-white/10 rounded-lg px-3 py-2 inline-block">
                    Ilustrasi pratinjau arsip contoh (Mode Simulasi). Hubungkan Firebase atau unggah
                    file asli untuk pratinjau &amp; unduhan berkas sesungguhnya.
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center text-slate-200 max-w-sm px-6">
                <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mx-auto mb-4">
                  {item.mediaType === 'video' ? (
                    <Film className="w-8 h-8 text-[#D9B441]" />
                  ) : item.mediaType === 'file' ? (
                    <FileArchive className="w-8 h-8 text-[#D9B441]" />
                  ) : (
                    <FileText className="w-8 h-8 text-[#D9B441]" />
                  )}
                </div>
                <p className="text-sm font-bold">{item.fileName}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Format berkas ini tidak mendukung pratinjau langsung di browser. Silakan unduh
                  untuk membuka di perangkat Anda.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Metadata & Actions Drawer */}
        <aside className="w-full lg:w-[370px] bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col max-h-[50vh] lg:max-h-full">
          <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                <ClassificationBadge level={item.classification} size="md" />
                <MediaTypeBadge type={item.mediaType} />
              </div>
              <p className="font-mono text-[11px] font-semibold text-slate-500">
                {item.archiveNumber}
              </p>
              <h2 className="text-base font-bold text-slate-900 leading-snug mt-0.5">
                {item.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="hidden lg:block p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0"
              aria-label="Tutup pratinjau"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
            {item.classification === 'RAHASIA' && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 flex items-start gap-2 text-rose-800">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span className="leading-relaxed font-medium">
                  Berkas berklasifikasi RAHASIA. Dilarang menyebarluaskan tanpa perintah pimpinan
                  Ditreskrimum Polda Banten.
                </span>
              </div>
            )}

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Keterangan Arsip
              </p>
              <p className="text-slate-700 leading-relaxed">
                {item.description || 'Tidak ada keterangan tambahan.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/80 divide-y divide-slate-100">
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-500">Kategori</span>
                <span className="font-semibold text-slate-800 text-right">{item.category}</span>
              </div>
              {item.mediaType === 'dokumen' && (item.subdit || item.unit) && (
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-500">Subdit / Unit</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {[item.subdit, item.unit].filter(Boolean).join(' • ')}
                  </span>
                </div>
              )}
              {item.mediaType === 'dokumen' && item.pelapor && (
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-500">Pelapor</span>
                  <span className="font-semibold text-slate-800 text-right">{item.pelapor}</span>
                </div>
              )}
              {item.mediaType === 'dokumen' && item.tersangka && (
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-500">Tersangka</span>
                  <span className="font-semibold text-slate-800 text-right">{item.tersangka}</span>
                </div>
              )}
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-500 inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Tgl. Dokumen
                </span>
                <span className="font-mono font-semibold text-slate-800">
                  {formatDateID(item.documentDate)}
                </span>
              </div>
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-500 inline-flex items-center gap-1">
                  <HardDrive className="w-3.5 h-3.5" /> Ukuran File
                </span>
                <span className="font-mono font-semibold text-slate-800">
                  {formatBytes(item.fileSize)}
                </span>
              </div>
              <div className="px-3.5 py-2.5">
                <span className="text-slate-500 inline-flex items-center gap-1 mb-1">
                  <UserCheck className="w-3.5 h-3.5" /> Diunggah Oleh
                </span>
                <p className="font-semibold text-slate-900">{item.uploadedByName}</p>
                <p className="font-mono text-[10px] text-slate-500 mt-0.5">
                  NRP {item.uploadedByNrp} • {formatDateTimeID(item.uploadedAt)}
                </p>
              </div>
              {item.updatedAt && (
                <div className="px-3.5 py-2.5">
                  <span className="text-slate-500">Terakhir Diperbarui</span>
                  <p className="text-slate-700 font-medium mt-0.5">
                    {item.updatedByName} • {formatDateTimeID(item.updatedAt)}
                  </p>
                </div>
              )}
            </div>

            {item.tags && item.tags.length > 0 && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 inline-flex items-center gap-1">
                  <Tag className="w-3 h-3" /> Tag / Kata Kunci
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-md"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Drawer footer buttons */}
          <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-2 shrink-0">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onDownload(item, resolvedUrl)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A1628] hover:bg-[#142847] text-white text-xs font-bold py-2.5 transition cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#D9B441]" />
                Unduh Arsip
              </button>
              {resolvedUrl && !item.isDemoSample && (
                <a
                  href={resolvedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Buka di tab baru"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 px-3 py-2.5 transition"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:border-[#C59B27] hover:bg-amber-50 text-slate-700 text-xs font-semibold py-2 transition cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit Metadata
              </button>
              <button
                type="button"
                onClick={() => onDelete(item)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 text-xs font-semibold py-2 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Arsip
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
