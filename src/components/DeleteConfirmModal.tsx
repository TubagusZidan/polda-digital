import React, { useState } from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import type { ArchiveItem } from '../types/archive';

interface DeleteConfirmModalProps {
  item: ArchiveItem | null;
  onClose: () => void;
  onConfirm: (item: ArchiveItem) => Promise<void>;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  item,
  onClose,
  onConfirm,
}) => {
  const [deleting, setDeleting] = useState(false);

  if (!item) return null;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onConfirm(item);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px] animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 animate-fade-in-up">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mb-4">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900">Hapus Arsip Secara Permanen?</h3>
        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
          Anda akan menghapus arsip{' '}
          <strong className="text-slate-900">{item.title}</strong> ({item.archiveNumber}). Tindakan
          ini akan menghapus berkas fisik dan metadata dari database serta dicatat pada Log Audit.
        </p>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-4 py-2 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2 cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {deleting ? 'Menghapus...' : 'Ya, Hapus Arsip'}
          </button>
        </div>
      </div>
    </div>
  );
};
