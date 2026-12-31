import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileArchive,
  FileText,
  Film,
  Image as ImageIcon,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  ACCEPTED_FILE_EXTENSIONS,
  ARCHIVE_CATEGORIES,
  MEDIA_TYPE_META,
  SUBDIT_OPTIONS,
  UNIT_SUGGESTIONS,
} from '../config/constants';
import { useAuth } from '../context/AuthContext';
import { uploadArchive } from '../services/archiveService';
import type { ArchiveCategory, ClassificationLevel, MediaType } from '../types/archive';
import { detectMediaType, formatBytes } from '../utils/format';

interface UploadModalProps {
  open: boolean;
  defaultMediaType?: MediaType;
  onClose: () => void;
  onSuccess: (title: string) => void;
  onError: (msg: string) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  open,
  defaultMediaType,
  onClose,
  onSuccess,
  onError,
}) => {
  const { officer } = useAuth();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<MediaType>(defaultMediaType || 'dokumen');
  const [title, setTitle] = useState('');
  const [archiveNumber, setArchiveNumber] = useState('');
  const [category, setCategory] = useState<ArchiveCategory>('Surat Masuk / Keluar');
  const [classification, setClassification] = useState<ClassificationLevel>('TERBATAS');
  const [documentDate, setDocumentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [subdit, setSubdit] = useState('');
  const [unit, setUnit] = useState('');
  const [pelapor, setPelapor] = useState('');
  const [tersangka, setTersangka] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [description, setDescription] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMediaType(defaultMediaType || 'dokumen');
      if (defaultMediaType === 'foto') setCategory('Dokumentasi Kegiatan');
      if (defaultMediaType === 'video') setCategory('Dokumentasi Kegiatan');
      setLocalError(null);
      setProgress(0);
    }
  }, [open, defaultMediaType]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!open || !officer) return null;

  const resetAndClose = () => {
    if (uploading) return;
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setTitle('');
    setArchiveNumber('');
    setSubdit('');
    setUnit('');
    setPelapor('');
    setTersangka('');
    setTagsInput('');
    setDescription('');
    setLocalError(null);
    setProgress(0);
    onClose();
  };

  const applySelectedFile = (selected: File) => {
    setLocalError(null);
    const detected = detectMediaType(selected);
    const maxBytes = MEDIA_TYPE_META[detected].maxBytes;

    if (selected.size > maxBytes) {
      setLocalError(
        `Ukuran file terlalu besar (${formatBytes(selected.size)}). Batas maksimal untuk ${MEDIA_TYPE_META[detected].label} adalah ${MEDIA_TYPE_META[detected].maxLabel}.`
      );
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setMediaType(detected);

    if (detected === 'foto' || detected === 'video') {
      setPreviewUrl(URL.createObjectURL(selected));
    } else {
      setPreviewUrl(null);
    }

    if (!title.trim()) {
      const baseName = selected.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
      setTitle(baseName);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) applySelectedFile(dropped);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setLocalError('Silakan pilih atau seret file dokumen, foto, atau video terlebih dahulu.');
      return;
    }
    if (!title.trim()) {
      setLocalError('Judul arsip wajib diisi.');
      return;
    }
    if (!archiveNumber.trim()) {
      setLocalError('Nomor arsip / nomor surat / nomor LP wajib diisi.');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 12);

    setLocalError(null);
    setUploading(true);
    setProgress(8);

    try {
      await uploadArchive(
        {
          file,
          title,
          archiveNumber,
          category,
          classification,
          documentDate,
          description,
          tags,
          mediaType,
          ...(mediaType === 'dokumen'
            ? { subdit, unit, pelapor, tersangka }
            : {}),
        },
        officer,
        (pct) => setProgress(pct)
      );
      setUploading(false);
      onSuccess(title.trim());
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setTitle('');
      setArchiveNumber('');
      setSubdit('');
      setUnit('');
      setPelapor('');
      setTersangka('');
      setTagsInput('');
      setDescription('');
      setProgress(0);
      onClose();
    } catch (err) {
      setUploading(false);
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal mengunggah arsip. Periksa koneksi & aturan Firebase Storage.';
      setLocalError(msg);
      onError(msg);
    }
  };

  const FileIcon =
    mediaType === 'foto'
      ? ImageIcon
      : mediaType === 'video'
        ? Film
        : mediaType === 'dokumen'
          ? FileText
          : FileArchive;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px] animate-fade-in">
      <div className="w-full max-w-2xl max-h-[92vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-fade-in-up">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0A1628] text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="text-base font-bold tracking-tight">Unggah Arsip Baru</h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Oleh {officer.name} (NRP {officer.nrp})
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            disabled={uploading}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer disabled:opacity-40"
            aria-label="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5 flex-1">
          {localError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span className="font-medium leading-relaxed">{localError}</span>
            </div>
          )}

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`relative rounded-2xl border-2 border-dashed p-5 text-center transition cursor-pointer ${
              isDragging
                ? 'border-[#C59B27] bg-amber-50/70'
                : file
                  ? 'border-emerald-300 bg-emerald-50/40'
                  : 'border-slate-300 hover:border-[#0A1628] bg-slate-50/70'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_FILE_EXTENSIONS}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) applySelectedFile(f);
              }}
            />

            {!file ? (
              <div className="py-3">
                <div className="w-12 h-12 rounded-2xl bg-[#0A1628] text-[#D9B441] flex items-center justify-center mx-auto mb-3 shadow-sm">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-slate-900">
                  Klik untuk memilih file atau seret ke sini
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Mendukung PDF, DOCX, XLSX, PPTX, JPG/PNG, MP4/WEBM, ZIP/RAR (maks. 25 MB dokumen/foto,
                  100 MB video)
                </p>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-4 text-left">
                <div className="w-20 h-20 rounded-xl bg-slate-900 overflow-hidden shrink-0 flex items-center justify-center border border-slate-200">
                  {previewUrl && mediaType === 'foto' ? (
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : previewUrl && mediaType === 'video' ? (
                    <video src={previewUrl} className="w-full h-full object-cover" muted />
                  ) : (
                    <FileIcon className="w-8 h-8 text-[#D9B441]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-bold mb-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    File siap diunggah
                  </div>
                  <p className="text-sm font-bold text-slate-900 truncate">{file.name}</p>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    {MEDIA_TYPE_META[mediaType].label} • {formatBytes(file.size)}
                  </p>
                  <p className="text-[11px] text-[#1E3A64] font-semibold mt-1">
                    Klik untuk mengganti file
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Metadata Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Judul Arsip <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Laporan Anev Mingguan Subdit Ditreskrimum"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Arsip / LP / Surat <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={archiveNumber}
                onChange={(e) => setArchiveNumber(e.target.value)}
                placeholder="B/105/XII/2026/BINOPS"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Dokumen / Kejadian
              </label>
              <input
                type="date"
                value={documentDate}
                onChange={(e) => setDocumentDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kategori Ruangan
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ArchiveCategory)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 bg-white focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
              >
                {ARCHIVE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tingkat Klasifikasi
              </label>
              <select
                value={classification}
                onChange={(e) => setClassification(e.target.value as ClassificationLevel)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 bg-white focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
              >
                <option value="BIASA">BIASA — Dinas Rutin</option>
                <option value="TERBATAS">TERBATAS — Internal Binops</option>
                <option value="RAHASIA">RAHASIA — Akses Diaudit Ketat</option>
              </select>
            </div>

            {mediaType === 'dokumen' && (
              <div className="sm:col-span-2 rounded-xl border border-blue-200/80 bg-blue-50/50 p-4 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-900">
                  Atribut Khusus Surat &amp; Dokumen (Opsional)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Subdit
                    </label>
                    <select
                      value={subdit}
                      onChange={(e) => setSubdit(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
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
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Unit
                    </label>
                    <input
                      type="text"
                      list="upload-unit-suggestions"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="Contoh: Unit I, Unit II, Opsnal..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
                    />
                    <datalist id="upload-unit-suggestions">
                      {UNIT_SUGGESTIONS.map((u) => (
                        <option key={u} value={u} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Pelapor
                    </label>
                    <input
                      type="text"
                      value={pelapor}
                      onChange={(e) => setPelapor(e.target.value)}
                      placeholder="Nama pelapor (jika terkait LP)"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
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
                      placeholder="Nama tersangka/terlapor (jika ada)"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tag / Kata Kunci <span className="text-slate-400 font-normal">(pisahkan koma)</span>
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="misal: anev, desember-2026, rapat, opsnal"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Keterangan / Ringkasan Isi
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Catatan singkat isi dokumen, tujuan surat, atau keterangan dokumentasi..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25 resize-none"
              />
            </div>
          </div>

          {uploading && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>Mengunggah ke penyimpanan arsip...</span>
                <span className="font-mono">{progress}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0A1628] to-[#C59B27] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Footer actions inside form */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={resetAndClose}
              disabled={uploading}
              className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-4 py-2.5 transition cursor-pointer disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={uploading || !file}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A1628] hover:bg-[#142847] text-white text-xs font-bold px-5 py-2.5 shadow-sm transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <UploadCloud className="w-4 h-4 text-[#D9B441]" />
              {uploading ? 'Menyimpan...' : 'Simpan ke Arsip'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
