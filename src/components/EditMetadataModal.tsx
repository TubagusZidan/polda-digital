import React, { useEffect, useState } from 'react';
import { Save, X } from 'lucide-react';
import { ARCHIVE_CATEGORIES, SUBDIT_OPTIONS, UNIT_SUGGESTIONS } from '../config/constants';
import type {
  ArchiveCategory,
  ArchiveItem,
  ClassificationLevel,
  UpdateArchiveInput,
} from '../types/archive';

interface EditMetadataModalProps {
  item: ArchiveItem | null;
  onClose: () => void;
  onSave: (item: ArchiveItem, updates: UpdateArchiveInput) => Promise<void>;
}

export const EditMetadataModal: React.FC<EditMetadataModalProps> = ({
  item,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [archiveNumber, setArchiveNumber] = useState('');
  const [category, setCategory] = useState<ArchiveCategory>('Surat Masuk / Keluar');
  const [classification, setClassification] = useState<ClassificationLevel>('TERBATAS');
  const [documentDate, setDocumentDate] = useState('');
  const [subdit, setSubdit] = useState('');
  const [unit, setUnit] = useState('');
  const [pelapor, setPelapor] = useState('');
  const [tersangka, setTersangka] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!item) return;
    setTitle(item.title);
    setArchiveNumber(item.archiveNumber);
    setCategory(item.category);
    setClassification(item.classification);
    setDocumentDate(item.documentDate);
    setSubdit(item.subdit || '');
    setUnit(item.unit || '');
    setPelapor(item.pelapor || '');
    setTersangka(item.tersangka || '');
    setTagsInput((item.tags || []).join(', '));
    setDescription(item.description || '');
  }, [item]);

  if (!item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !archiveNumber.trim()) return;
    setSaving(true);
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 12);
    try {
      await onSave(item, {
        title,
        archiveNumber,
        category,
        classification,
        documentDate,
        description,
        tags,
        ...(item.mediaType === 'dokumen'
          ? { subdit, unit, pelapor, tersangka }
          : {}),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px] animate-fade-in">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-fade-in-up">
        <div className="px-6 py-4 bg-[#0A1628] text-white flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold">Edit Metadata Arsip</h2>
            <p className="text-[11px] text-slate-300 font-mono truncate max-w-xs mt-0.5">
              {item.fileName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Arsip</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Arsip / LP
              </label>
              <input
                type="text"
                value={archiveNumber}
                onChange={(e) => setArchiveNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono focus:border-[#0A1628] focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Dokumen
              </label>
              <input
                type="date"
                value={documentDate}
                onChange={(e) => setDocumentDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0A1628] focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ArchiveCategory)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#0A1628] focus:outline-none"
              >
                {ARCHIVE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Klasifikasi</label>
              <select
                value={classification}
                onChange={(e) => setClassification(e.target.value as ClassificationLevel)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#0A1628] focus:outline-none"
              >
                <option value="BIASA">BIASA</option>
                <option value="TERBATAS">TERBATAS</option>
                <option value="RAHASIA">RAHASIA</option>
              </select>
            </div>
          </div>

          {item.mediaType === 'dokumen' && (
            <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-3.5 space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-900">
                Atribut Khusus Surat &amp; Dokumen
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subdit</label>
                  <select
                    value={subdit}
                    onChange={(e) => setSubdit(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white focus:border-[#0A1628] focus:outline-none"
                  >
                    <option value="">-- Pilih Subdit --</option>
                    {SUBDIT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Unit</label>
                  <input
                    type="text"
                    list="edit-unit-suggestions"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="Unit I, Opsnal..."
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0A1628] focus:outline-none"
                  />
                  <datalist id="edit-unit-suggestions">
                    {UNIT_SUGGESTIONS.map((u) => (
                      <option key={u} value={u} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Pelapor</label>
                  <input
                    type="text"
                    value={pelapor}
                    onChange={(e) => setPelapor(e.target.value)}
                    placeholder="Nama pelapor"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tersangka / Terlapor
                  </label>
                  <input
                    type="text"
                    value={tersangka}
                    onChange={(e) => setTersangka(e.target.value)}
                    placeholder="Nama tersangka/terlapor"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#0A1628] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tag (pisahkan koma)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0A1628] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Keterangan</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0A1628] focus:outline-none resize-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-4 py-2 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A1628] hover:bg-[#142847] text-white text-xs font-bold px-4 py-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5 text-[#D9B441]" />
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
