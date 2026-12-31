import React from 'react';
import {
  Download,
  Eye,
  FileArchive,
  FileText,
  Film,
  Image as ImageIcon,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { ArchiveItem } from '../types/archive';
import { formatBytes, formatDateID, getFileExtension } from '../utils/format';
import { ClassificationBadge } from './ClassificationBadge';

interface ArchiveCardProps {
  item: ArchiveItem;
  onPreview: (item: ArchiveItem) => void;
  onEdit: (item: ArchiveItem) => void;
  onDelete: (item: ArchiveItem) => void;
  onDownload: (item: ArchiveItem) => void;
}

export const ArchiveCard: React.FC<ArchiveCardProps> = ({
  item,
  onPreview,
  onEdit,
  onDelete,
  onDownload,
}) => {
  const ext = getFileExtension(item.fileName);

  const PlaceholderIcon =
    item.mediaType === 'video'
      ? Film
      : item.mediaType === 'foto'
        ? ImageIcon
        : item.mediaType === 'dokumen'
          ? FileText
          : FileArchive;

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col hover:border-[#C59B27] hover:shadow-lg hover:shadow-slate-900/[0.06] transition-all">
      {/* Thumbnail area */}
      <div
        onClick={() => onPreview(item)}
        className="relative aspect-[16/10] bg-slate-900 overflow-hidden cursor-pointer"
      >
        {item.thumbnailUrl ? (
          <img
            src={item.thumbnailUrl}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0A1628] to-[#1A355E] text-white/90">
            <PlaceholderIcon className="w-11 h-11 text-[#D9B441] mb-2" />
            <span className="font-mono text-xs font-bold tracking-widest bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-md">
              {ext}
            </span>
          </div>
        )}

        {/* Top badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
          <ClassificationBadge level={item.classification} />
          <span className="font-mono text-[10px] font-bold bg-[#0A1628]/85 backdrop-blur-sm text-white px-2 py-0.5 rounded-md border border-white/15">
            {ext}
          </span>
        </div>

        {/* Hover preview cue */}
        <div className="absolute inset-0 bg-[#0A1628]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#0A1628] text-xs font-bold px-3.5 py-1.5 shadow-lg">
            <Eye className="w-3.5 h-3.5" />
            Buka Pratinjau
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col">
        <p className="font-mono text-[10px] font-semibold text-slate-500 truncate">
          {item.archiveNumber}
        </p>
        <h3
          onClick={() => onPreview(item)}
          className="text-sm font-bold text-slate-900 line-clamp-2 mt-1 leading-snug cursor-pointer hover:text-[#1E3A64]"
        >
          {item.title}
        </h3>
        <p className="text-xs text-slate-500 mt-1.5 truncate">{item.category}</p>
        {item.mediaType === 'dokumen' && (item.subdit || item.unit || item.pelapor || item.tersangka) && (
          <div className="mt-2 space-y-0.5 text-[11px] text-slate-600">
            {(item.subdit || item.unit) && (
              <p className="truncate font-medium text-[#1E3A64]">
                {[item.subdit, item.unit].filter(Boolean).join(' • ')}
              </p>
            )}
            {(item.pelapor || item.tersangka) && (
              <p className="truncate text-[10px] text-slate-500">
                {item.pelapor ? `Pel: ${item.pelapor}` : ''}
                {item.pelapor && item.tersangka ? ' • ' : ''}
                {item.tersangka ? `Tsk: ${item.tersangka}` : ''}
              </p>
            )}
          </div>
        )}

        <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-slate-100 text-[11px] text-slate-500">
          <span className="truncate font-medium">
            {item.uploadedByRank} • {formatDateID(item.documentDate)}
          </span>
          <span className="font-mono font-semibold text-slate-700 shrink-0">
            {formatBytes(item.fileSize)}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-2.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPreview(item)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 hover:bg-[#0A1628] hover:text-white text-slate-700 text-xs font-semibold py-1.5 transition cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            Lihat
          </button>
          <button
            type="button"
            onClick={() => onDownload(item)}
            title="Unduh file"
            className="p-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-600 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(item)}
            title="Edit metadata"
            className="p-1.5 rounded-lg border border-slate-200 hover:border-[#C59B27] hover:bg-amber-50 text-slate-600 hover:text-amber-800 transition cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            title="Hapus arsip"
            className="p-1.5 rounded-lg border border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-slate-600 hover:text-rose-700 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
