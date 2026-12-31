import React from 'react';
import { Download, Eye, FileArchive, FileText, Film, Image as ImageIcon, Pencil, Trash2 } from 'lucide-react';
import type { ArchiveItem } from '../types/archive';
import { formatBytes, formatDateID, getFileExtension } from '../utils/format';
import { ClassificationBadge, MediaTypeBadge } from './ClassificationBadge';

interface ArchiveTableProps {
  items: ArchiveItem[];
  onPreview: (item: ArchiveItem) => void;
  onEdit: (item: ArchiveItem) => void;
  onDelete: (item: ArchiveItem) => void;
  onDownload: (item: ArchiveItem) => void;
}

export const ArchiveTable: React.FC<ArchiveTableProps> = ({
  items,
  onPreview,
  onEdit,
  onDelete,
  onDownload,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Arsip / Nomor</th>
              <th className="py-3 px-3">Jenis</th>
              <th className="py-3 px-3">Kategori</th>
              <th className="py-3 px-3">Klasifikasi</th>
              <th className="py-3 px-3">Tgl. Dokumen</th>
              <th className="py-3 px-3">Pengunggah</th>
              <th className="py-3 px-3 text-right">Ukuran</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {items.map((item) => {
              const Icon =
                item.mediaType === 'video'
                  ? Film
                  : item.mediaType === 'foto'
                    ? ImageIcon
                    : item.mediaType === 'dokumen'
                      ? FileText
                      : FileArchive;

              return (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/90 transition-colors group"
                >
                  <td className="py-3 px-4 max-w-xs">
                    <button
                      type="button"
                      onClick={() => onPreview(item)}
                      className="flex items-start gap-3 text-left cursor-pointer w-full"
                    >
                      <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 mt-0.5">
                        {item.thumbnailUrl ? (
                          <img
                            src={item.thumbnailUrl}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Icon className="w-4 h-4 text-slate-600" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 group-hover:text-[#1E3A64] line-clamp-1">
                          {item.title}
                        </p>
                        <p className="font-mono text-[10px] text-slate-500 truncate mt-0.5">
                          {item.archiveNumber} • {getFileExtension(item.fileName)}
                        </p>
                      </div>
                    </button>
                  </td>
                  <td className="py-3 px-3">
                    <MediaTypeBadge type={item.mediaType} />
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-600">
                    <p className="whitespace-nowrap">{item.category}</p>
                    {item.mediaType === 'dokumen' && (item.subdit || item.unit) && (
                      <p className="text-[10px] font-semibold text-[#1E3A64] whitespace-nowrap mt-0.5">
                        {[item.subdit, item.unit].filter(Boolean).join(' • ')}
                      </p>
                    )}
                    {item.mediaType === 'dokumen' && (item.pelapor || item.tersangka) && (
                      <p className="text-[10px] text-slate-500 truncate max-w-[200px] mt-0.5">
                        {item.pelapor ? `Pel: ${item.pelapor}` : ''}
                        {item.pelapor && item.tersangka ? ' | ' : ''}
                        {item.tersangka ? `Tsk: ${item.tersangka}` : ''}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <ClassificationBadge level={item.classification} />
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap font-mono">
                    {formatDateID(item.documentDate)}
                  </td>
                  <td className="py-3 px-3">
                    <p className="text-xs font-semibold text-slate-800 whitespace-nowrap">
                      {item.uploadedByRank}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400">
                      NRP {item.uploadedByNrp}
                    </p>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs text-slate-700 whitespace-nowrap">
                    {formatBytes(item.fileSize)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onPreview(item)}
                        title="Lihat pratinjau"
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-[#0A1628] hover:text-white transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownload(item)}
                        title="Unduh file"
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        title="Edit metadata"
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-amber-100 hover:text-amber-800 transition cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        title="Hapus arsip"
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-100 hover:text-rose-700 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
